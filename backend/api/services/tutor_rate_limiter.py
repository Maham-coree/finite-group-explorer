import hashlib
import hmac
import ipaddress
import math
import os
import secrets
import threading
import time
from collections import OrderedDict, deque
from dataclasses import dataclass
from urllib.parse import urlparse

import httpx


RATE_LIMIT_REST_TIMEOUT_SECONDS = 2.0
SHORT_WINDOW_MS = 60_000
LONG_WINDOW_MS = 3_600_000
SHORT_WINDOW_LIMIT = 6
LONG_WINDOW_LIMIT = 25
MAX_MEMORY_CLIENTS = 10_000

_RATE_LIMIT_SCRIPT = """
local function next_arrival(key, now_ms, capacity, interval_ms)
    local theoretical_arrival = tonumber(redis.call("GET", key) or "0")
    local burst_tolerance = (capacity - 1) * interval_ms
    local retry_ms = theoretical_arrival - burst_tolerance - now_ms
    if retry_ms > 0 then
        return false, retry_ms
    end
    return true, math.max(theoretical_arrival, now_ms) + interval_ms
end

local now_ms = tonumber(ARGV[1])
local short_capacity = tonumber(ARGV[2])
local short_interval_ms = tonumber(ARGV[3])
local long_capacity = tonumber(ARGV[4])
local long_interval_ms = tonumber(ARGV[5])
local short_allowed, short_next = next_arrival(KEYS[1], now_ms, short_capacity, short_interval_ms)
local long_allowed, long_next = next_arrival(KEYS[2], now_ms, long_capacity, long_interval_ms)

if not short_allowed or not long_allowed then
    local retry_ms = 0
    if not short_allowed then
        retry_ms = math.max(retry_ms, short_next)
    end
    if not long_allowed then
        retry_ms = math.max(retry_ms, long_next)
    end
    return {0, math.max(1, math.ceil(retry_ms / 1000))}
end

redis.call("SET", KEYS[1], short_next, "PX", short_interval_ms * short_capacity * 2)
redis.call("SET", KEYS[2], long_next, "PX", long_interval_ms * long_capacity * 2)
return {1, 0}
"""


class RateLimitStorageUnavailable(Exception):
    pass


@dataclass(frozen=True)
class RateLimitDecision:
    allowed: bool
    retry_after_seconds: int = 0


class UpstashTutorRateLimiter:
    def configured(self) -> bool:
        url = os.getenv("UPSTASH_REDIS_REST_URL", "").strip()
        token = os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
        parsed_url = urlparse(url)
        return parsed_url.scheme == "https" and bool(parsed_url.netloc) and bool(token)

    def check(self, client_ip: str) -> RateLimitDecision:
        url = os.getenv("UPSTASH_REDIS_REST_URL", "").strip().rstrip("/")
        token = os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
        parsed_url = urlparse(url)
        if parsed_url.scheme != "https" or not parsed_url.netloc or not token:
            raise RateLimitStorageUnavailable

        try:
            address = ipaddress.ip_address(client_ip)
        except ValueError as exc:
            raise RateLimitStorageUnavailable from exc
        if isinstance(address, ipaddress.IPv6Address) and address.ipv4_mapped:
            address = address.ipv4_mapped
        client_id = hmac.new(token.encode("utf-8"), address.packed, hashlib.sha256).hexdigest()

        now_ms = int(time.time() * 1000)
        key_prefix = f"finite-group-explorer:tutor:{{{client_id}}}"
        keys = [f"{key_prefix}:minute", f"{key_prefix}:hour"]
        command = [
            "EVAL",
            _RATE_LIMIT_SCRIPT,
            str(len(keys)),
            *keys,
            str(now_ms),
            str(SHORT_WINDOW_LIMIT),
            str(SHORT_WINDOW_MS // SHORT_WINDOW_LIMIT),
            str(LONG_WINDOW_LIMIT),
            str(LONG_WINDOW_MS // LONG_WINDOW_LIMIT),
        ]

        try:
            response = httpx.post(
                url,
                json=command,
                headers={"Authorization": f"Bearer {token}"},
                timeout=RATE_LIMIT_REST_TIMEOUT_SECONDS,
            )
            response.raise_for_status()
            payload = response.json()
        except httpx.HTTPError as exc:
            raise RateLimitStorageUnavailable from exc
        except ValueError as exc:
            raise RateLimitStorageUnavailable from exc

        result = payload.get("result") if isinstance(payload, dict) else None
        if (
            not isinstance(result, list)
            or len(result) != 2
            or type(result[0]) is not int
            or result[0] not in (0, 1)
            or type(result[1]) is not int
            or result[1] < 0
        ):
            raise RateLimitStorageUnavailable
        return RateLimitDecision(bool(result[0]), result[1])


class InMemoryTutorRateLimiter:
    def __init__(self, max_clients: int = MAX_MEMORY_CLIENTS, clock=None):
        self._max_clients = max(1, max_clients)
        self._clock = clock or time.monotonic
        self._secret = secrets.token_bytes(32)
        self._clients: OrderedDict[str, deque[float]] = OrderedDict()
        self._lock = threading.Lock()

    def _client_key(self, client_ip: str) -> str:
        address = ipaddress.ip_address(client_ip)
        if isinstance(address, ipaddress.IPv6Address) and address.ipv4_mapped:
            address = address.ipv4_mapped
        return hmac.new(self._secret, address.packed, hashlib.sha256).hexdigest()

    def check(self, client_ip: str) -> RateLimitDecision:
        client_key = self._client_key(client_ip)
        now = self._clock()
        minute_ago = now - SHORT_WINDOW_MS / 1000
        hour_ago = now - LONG_WINDOW_MS / 1000

        with self._lock:
            events = self._clients.get(client_key)
            if events is not None:
                self._clients.move_to_end(client_key)
                while events and events[0] <= hour_ago:
                    events.popleft()
                if not events:
                    del self._clients[client_key]
                    events = None

            if events is None:
                while len(self._clients) >= self._max_clients:
                    oldest_key, oldest_events = next(iter(self._clients.items()))
                    if oldest_events and oldest_events[-1] > hour_ago:
                        retry_after = max(1, math.ceil(oldest_events[-1] + LONG_WINDOW_MS / 1000 - now))
                        return RateLimitDecision(False, retry_after)
                    del self._clients[oldest_key]
                events = deque()
                self._clients[client_key] = events

            recent_minute = [timestamp for timestamp in events if timestamp > minute_ago]
            retry_after = 0
            if len(recent_minute) >= SHORT_WINDOW_LIMIT:
                retry_after = math.ceil(recent_minute[0] + SHORT_WINDOW_MS / 1000 - now)
            if len(events) >= LONG_WINDOW_LIMIT:
                retry_after = max(
                    retry_after,
                    math.ceil(events[0] + LONG_WINDOW_MS / 1000 - now),
                )
            if retry_after:
                return RateLimitDecision(False, max(1, retry_after))

            events.append(now)
            return RateLimitDecision(True)


class TutorRateLimiter:
    def __init__(self):
        self._upstash = UpstashTutorRateLimiter()
        self._memory = InMemoryTutorRateLimiter()

    def mode(self) -> str:
        return "shared" if self._upstash.configured() else "instance"

    def active(self) -> bool:
        return True

    def check(self, client_ip: str) -> RateLimitDecision:
        if self._upstash.configured():
            return self._upstash.check(client_ip)
        return self._memory.check(client_ip)


tutor_rate_limiter = TutorRateLimiter()
