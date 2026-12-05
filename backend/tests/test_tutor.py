from types import SimpleNamespace
from unittest.mock import Mock

import httpx
import pytest
from google.genai import errors
from fastapi.testclient import TestClient

from api.routes import tutor
from api.services.tutor_rate_limiter import (
    InMemoryTutorRateLimiter,
    RateLimitDecision,
    RateLimitStorageUnavailable,
    TutorRateLimiter,
    UpstashTutorRateLimiter,
)
from api.services.tutor_service import (
    LESSON_CONTEXT,
    MAX_HISTORY_MESSAGE_CHARS,
    MAX_HISTORY_MESSAGES,
    MAX_OUTPUT_TOKENS,
    MODE_INSTRUCTIONS,
    GEMINI_FREE_TIER_MODEL,
    TutorProvider,
    TutorServiceError,
)
from api.services import tutor_service
from main import app


client = TestClient(app, headers={"x-forwarded-for": "203.0.113.1"})


@pytest.fixture(autouse=True)
def configure_shared_limiter_for_tests(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("UPSTASH_REDIS_REST_URL", "https://redis.example.test")
    monkeypatch.setenv("UPSTASH_REDIS_REST_TOKEN", "test-redis-token")
    monkeypatch.setattr(tutor.tutor_rate_limiter, "check", Mock(return_value=RateLimitDecision(allowed=True)))


def test_tutor_status_and_disabled_chat(monkeypatch):
    monkeypatch.setenv("AI_TUTOR_ENABLED", "false")
    monkeypatch.setenv("GEMINI_API_KEY", "not-a-real-key")

    def unexpected_provider_call(*args, **kwargs):
        raise AssertionError("disabled tutor must not call Gemini")

    monkeypatch.setattr(tutor_service.genai, "Client", unexpected_provider_call)
    monkeypatch.setattr(tutor.tutor_rate_limiter, "check", unexpected_provider_call)
    status = client.get("/api/tutor/status")
    assert status.status_code == 200
    assert status.json() == {
        "enabled": False,
        "providerConfigured": False,
        "rateLimitActive": True,
        "rateLimitMode": "shared",
    }

    response = client.post(
        "/api/tutor/chat",
        json={"topic": "cyclic", "mode": "explain", "question": "What is a generator?"},
    )
    assert response.status_code == 503
    assert "provider" not in response.json()["detail"].lower()
    assert "GEMINI_API_KEY" not in str(response.json())


def test_tutor_status_requires_enabled_switch_and_provider_settings(monkeypatch):
    monkeypatch.setenv("AI_TUTOR_ENABLED", "true")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    assert client.get("/api/tutor/status").json() == {
        "enabled": True,
        "providerConfigured": False,
        "rateLimitActive": True,
        "rateLimitMode": "shared",
    }


def test_tutor_request_validation():
    cases = [
        {"topic": "unsupported", "mode": "explain", "question": "Hello"},
        {"topic": "cyclic", "mode": "unsupported", "question": "Hello"},
        {"topic": "cyclic", "mode": "hint", "question": "   "},
        {"topic": "cyclic", "mode": "hint", "question": "x" * 2001},
        {
            "topic": "abelian",
            "mode": "generate",
            "question": "Make practice",
            "history": [{"role": "user", "content": f"message {index}"} for index in range(13)],
        },
    ]
    for payload in cases:
        assert client.post("/api/tutor/chat", json=payload).status_code == 422


def enable_test_provider(monkeypatch):
    monkeypatch.setenv("AI_TUTOR_ENABLED", "true")
    monkeypatch.setenv("GEMINI_API_KEY", "test-secret")
    monkeypatch.setenv("AI_PROVIDER_TIMEOUT_SECONDS", "3")


def patch_gemini(monkeypatch, response=None, error=None):
    captured = {}

    class FakeModelService:
        def generate_content(self, *, model, contents, config):
            captured["model"] = model
            captured["contents"] = contents
            captured["config"] = config
            if error is not None:
                raise error
            return response

    class FakeClient:
        def __init__(self, *, api_key, http_options):
            captured["api_key"] = api_key
            captured["http_options"] = http_options
            self.models = FakeModelService()

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return None

    monkeypatch.setattr(tutor_service.genai, "Client", FakeClient)
    return captured


def test_gemini_success_and_request_limits(monkeypatch):
    enable_test_provider(monkeypatch)
    captured = patch_gemini(monkeypatch, response=SimpleNamespace(text="A group has an identity."))
    response = client.post(
        "/api/tutor/chat",
        json={
            "topic": "group-fundamentals",
            "mode": "explain",
            "question": "What is an identity?",
            "history": [
                {"role": "user", "content": "Earlier question"},
                {"role": "tutor", "content": "Earlier response"},
            ],
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "message": "A group has an identity.",
        "topic": "group-fundamentals",
        "mode": "explain",
    }
    assert captured["model"] == GEMINI_FREE_TIER_MODEL
    assert captured["api_key"] == "test-secret"
    assert [(item.role, item.parts[0].text) for item in captured["contents"]] == [
        ("user", "Earlier question"),
        ("model", "Earlier response"),
        ("user", "What is an identity?"),
    ]
    assert "A group has closure, associativity" in captured["config"].system_instruction
    assert captured["config"].max_output_tokens == MAX_OUTPUT_TOKENS == 700
    assert captured["config"].temperature == 0.2
    assert captured["http_options"].timeout == 3000
    assert captured["http_options"].retry_options.attempts == 1


def test_tutor_chat_bounds_recent_history_and_message_size(monkeypatch):
    enable_test_provider(monkeypatch)
    captured = patch_gemini(
        monkeypatch,
        response=SimpleNamespace(text="Bounded context received."),
    )
    history = [
        {"role": "user", "content": f"message-{index}-" + ("x" * 1400)}
        for index in range(MAX_HISTORY_MESSAGES + 2)
    ]
    response = client.post(
        "/api/tutor/chat",
        json={
            "topic": "cyclic",
            "mode": "explain",
            "question": "Explain the current step.",
            "history": history,
        },
    )

    assert response.status_code == 200
    sent_history = captured["contents"][:-1]
    assert len(sent_history) == MAX_HISTORY_MESSAGES
    assert all(len(item.parts[0].text) == MAX_HISTORY_MESSAGE_CHARS for item in sent_history)
    assert sent_history[0].parts[0].text == history[2]["content"][-MAX_HISTORY_MESSAGE_CHARS:]
    assert sent_history[0].role == "user"
    assert captured["http_options"].timeout == 3000


@pytest.mark.parametrize(
    "topic",
    ["group-fundamentals", "cyclic", "abelian", "permutations", "dihedral"],
)
@pytest.mark.parametrize("mode", ["explain", "hint", "step-by-step", "check", "generate"])
def test_all_tutor_topics_and_modes_use_curated_context(monkeypatch, topic, mode):
    enable_test_provider(monkeypatch)
    captured = patch_gemini(
        monkeypatch,
        response=SimpleNamespace(text="A concise, grounded answer."),
    )
    result = TutorProvider().chat(topic, mode, "Help me understand this.", [])

    assert result["message"] == "A concise, grounded answer."
    assert topic in captured["config"].system_instruction
    assert LESSON_CONTEXT[topic] in captured["config"].system_instruction
    assert MODE_INSTRUCTIONS[mode] in captured["config"].system_instruction
    assert captured["model"] == GEMINI_FREE_TIER_MODEL


def test_gemini_missing_key_fails_without_calling_provider(monkeypatch):
    monkeypatch.setenv("AI_TUTOR_ENABLED", "true")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    gemini_client = Mock(side_effect=AssertionError("Gemini must not be called"))
    monkeypatch.setattr(tutor_service.genai, "Client", gemini_client)
    provider = TutorProvider()
    with pytest.raises(TutorServiceError) as error:
        provider.chat("cyclic", "hint", "Try this", [])
    assert error.value.status_code == 503
    gemini_client.assert_not_called()


def test_gemini_timeout_maps_to_safe_error(monkeypatch):
    enable_test_provider(monkeypatch)
    patch_gemini(monkeypatch, error=httpx.TimeoutException("secret internal details"))
    response = client.post(
        "/api/tutor/chat",
        json={"topic": "cyclic", "mode": "hint", "question": "What should I try?"},
    )
    assert response.status_code == 504
    assert "timed out" in response.json()["detail"].lower()
    assert "secret internal details" not in str(response.json())


def test_gemini_network_error_maps_to_safe_error(monkeypatch):
    enable_test_provider(monkeypatch)
    patch_gemini(monkeypatch, error=httpx.ConnectError("private network detail"))
    response = client.post(
        "/api/tutor/chat",
        json={"topic": "abelian", "mode": "generate", "question": "Give me practice."},
    )
    assert response.status_code == 503
    assert "temporarily unavailable" in response.json()["detail"].lower()
    assert "private network detail" not in str(response.json())


def test_gemini_invalid_response_maps_to_safe_error(monkeypatch):
    enable_test_provider(monkeypatch)
    patch_gemini(monkeypatch, response=object())
    response = client.post(
        "/api/tutor/chat",
        json={"topic": "abelian", "mode": "generate", "question": "Give me practice."},
    )
    assert response.status_code == 502
    assert "invalid response" in response.json()["detail"].lower()


@pytest.mark.parametrize(
    ("status_code", "message"),
    [
        (401, "rejected the api key"),
        (403, "rejected the api key"),
        (429, "free-tier quota is temporarily exhausted"),
        (500, "temporarily unavailable"),
        (400, "could not process this request"),
    ],
)
def test_gemini_api_errors_map_to_friendly_messages(monkeypatch, status_code, message):
    enable_test_provider(monkeypatch)
    error = errors.APIError(status_code, {"error": {"message": "private provider detail"}})
    captured = patch_gemini(monkeypatch, error=error)
    response = client.post(
        "/api/tutor/chat",
        json={"topic": "cyclic", "mode": "explain", "question": "Explain generators."},
    )

    assert response.status_code == 503
    assert message in response.json()["detail"].lower()
    assert "private provider detail" not in str(response.json())
    assert captured["model"] == GEMINI_FREE_TIER_MODEL


def test_gemini_empty_response_has_a_distinct_safe_error(monkeypatch):
    enable_test_provider(monkeypatch)
    patch_gemini(monkeypatch, response=SimpleNamespace(text="  "))
    response = client.post(
        "/api/tutor/chat",
        json={"topic": "abelian", "mode": "generate", "question": "Give me practice."},
    )
    assert response.status_code == 502
    assert "empty response" in response.json()["detail"].lower()


def test_upstash_limiter_sends_hashed_ip_and_bounded_atomic_command(monkeypatch):
    monkeypatch.setenv("UPSTASH_REDIS_REST_URL", "https://redis.example.test/")
    monkeypatch.setenv("UPSTASH_REDIS_REST_TOKEN", "limiter-secret")
    monkeypatch.setattr("api.services.tutor_rate_limiter.time.time", lambda: 1_700_000_000)
    captured = {}

    class FakeRestResponse:
        def raise_for_status(self):
            return None

        def json(self):
            return {"result": [1, 0]}

    def fake_post(url, **kwargs):
        captured["url"] = url
        captured.update(kwargs)
        return FakeRestResponse()

    monkeypatch.setattr("api.services.tutor_rate_limiter.httpx.post", fake_post)
    decision = UpstashTutorRateLimiter().check("203.0.113.8")

    assert decision == RateLimitDecision(allowed=True)
    assert captured["url"] == "https://redis.example.test"
    assert captured["headers"] == {"Authorization": "Bearer limiter-secret"}
    assert captured["timeout"] == 2
    command = captured["json"]
    assert command[0] == "EVAL"
    assert command[2] == "2"
    assert len(command[3].split(":")[2].strip("{}")) == 64
    assert "203.0.113.8" not in command[3]
    assert command[4].endswith(":hour")
    assert command[6:] == ["6", "10000", "25", "144000"]


def test_upstash_limiter_returns_retry_after_for_denied_response(monkeypatch):
    monkeypatch.setenv("UPSTASH_REDIS_REST_URL", "https://redis.example.test")
    monkeypatch.setenv("UPSTASH_REDIS_REST_TOKEN", "limiter-secret")

    class FakeRestResponse:
        def raise_for_status(self):
            return None

        def json(self):
            return {"result": [0, 17]}

    monkeypatch.setattr(
        "api.services.tutor_rate_limiter.httpx.post",
        lambda *args, **kwargs: FakeRestResponse(),
    )
    assert UpstashTutorRateLimiter().check("198.51.100.4") == RateLimitDecision(
        allowed=False,
        retry_after_seconds=17,
    )


def test_upstash_limiter_fails_closed_when_unconfigured_or_unreachable(monkeypatch):
    limiter = UpstashTutorRateLimiter()
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)
    with pytest.raises(RateLimitStorageUnavailable):
        limiter.check("198.51.100.4")

    monkeypatch.setenv("UPSTASH_REDIS_REST_URL", "https://redis.example.test")
    monkeypatch.setenv("UPSTASH_REDIS_REST_TOKEN", "limiter-secret")
    def timeout(*args, **kwargs):
        raise httpx.TimeoutException("private timeout")

    monkeypatch.setattr("api.services.tutor_rate_limiter.httpx.post", timeout)
    with pytest.raises(RateLimitStorageUnavailable):
        limiter.check("198.51.100.4")


def test_memory_limiter_enforces_limits_and_bounds_client_storage():
    now = [1000.0]
    limiter = InMemoryTutorRateLimiter(max_clients=1, clock=lambda: now[0])

    for _ in range(6):
        assert limiter.check("203.0.113.1").allowed
    blocked = limiter.check("203.0.113.1")
    assert not blocked.allowed
    assert blocked.retry_after_seconds == 60

    assert not limiter.check("203.0.113.2").allowed
    assert len(limiter._clients) == 1

    now[0] += 3601
    assert limiter.check("203.0.113.2").allowed
    assert len(limiter._clients) == 1


def test_memory_limiter_enforces_hourly_limit():
    now = [1000.0]
    limiter = InMemoryTutorRateLimiter(clock=lambda: now[0])
    for _ in range(25):
        assert limiter.check("203.0.113.5").allowed
        now[0] += 11
    blocked = limiter.check("203.0.113.5")
    assert not blocked.allowed
    assert blocked.retry_after_seconds == 3600 - 25 * 11


def test_tutor_chat_uses_and_reports_instance_fallback_without_upstash(monkeypatch):
    enable_test_provider(monkeypatch)
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL")
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN")
    instance_limiter = TutorRateLimiter()
    monkeypatch.setattr(
        instance_limiter,
        "_memory",
        InMemoryTutorRateLimiter(clock=lambda: 1000.0),
    )
    monkeypatch.setattr(tutor.tutor_rate_limiter, "check", instance_limiter.check)
    provider_chat = Mock(
        return_value={
            "message": "A group has an identity.",
            "topic": "cyclic",
            "mode": "explain",
        }
    )
    monkeypatch.setattr(tutor.tutor_provider, "chat", provider_chat)

    status_response = client.get("/api/tutor/status")
    assert status_response.json()["rateLimitActive"] is True
    assert status_response.json()["rateLimitMode"] == "instance"

    response = client.post(
        "/api/tutor/chat",
        json={"topic": "cyclic", "mode": "explain", "question": "What is an identity?"},
    )
    assert response.status_code == 200
    assert response.json()["message"] == "A group has an identity."
    provider_chat.assert_called_once()

    for _ in range(5):
        assert client.post(
            "/api/tutor/chat",
            json={"topic": "cyclic", "mode": "explain", "question": "What is an identity?"},
        ).status_code == 200
    blocked = client.post(
        "/api/tutor/chat",
        json={"topic": "cyclic", "mode": "explain", "question": "What is an identity?"},
    )
    assert blocked.status_code == 429
    assert provider_chat.call_count == 6


def test_tutor_chat_fails_closed_when_shared_limiter_is_unavailable(monkeypatch):
    enable_test_provider(monkeypatch)

    def unavailable(*args, **kwargs):
        raise RateLimitStorageUnavailable

    def unexpected_provider_call(*args, **kwargs):
        raise AssertionError("limiter failure must prevent provider calls")

    monkeypatch.setattr(tutor.tutor_rate_limiter, "check", unavailable)
    monkeypatch.setattr(tutor_service.genai, "Client", unexpected_provider_call)
    response = client.post(
        "/api/tutor/chat",
        headers={"x-forwarded-for": "198.51.100.4"},
        json={"topic": "cyclic", "mode": "hint", "question": "What is my next step?"},
    )
    assert response.status_code == 503
    assert "request protection" in response.json()["detail"].lower()


def test_tutor_chat_returns_friendly_rate_limit_error_and_retry_after(monkeypatch):
    enable_test_provider(monkeypatch)
    checked_ips = []

    def blocked(client_ip):
        checked_ips.append(client_ip)
        return RateLimitDecision(allowed=False, retry_after_seconds=23)

    def unexpected_provider_call(*args, **kwargs):
        raise AssertionError("a rate-limited request must not call the provider")

    monkeypatch.setattr(tutor.tutor_rate_limiter, "check", blocked)
    monkeypatch.setattr(tutor_service.genai, "Client", unexpected_provider_call)
    response = client.post(
        "/api/tutor/chat",
        headers={"x-forwarded-for": "198.51.100.8, 10.0.0.1"},
        json={"topic": "cyclic", "mode": "hint", "question": "What is my next step?"},
    )
    assert response.status_code == 429
    assert response.headers["retry-after"] == "23"
    assert "request limit" in response.json()["detail"].lower()
    assert checked_ips == ["198.51.100.8"]


def test_tutor_provider_error_is_safe(monkeypatch):
    def timeout_error(*args, **kwargs):
        raise tutor.TutorServiceError("The AI tutor timed out. Please retry.", 504)

    monkeypatch.setattr(tutor.tutor_provider, "chat", timeout_error)
    response = client.post(
        "/api/tutor/chat",
        json={"topic": "dihedral", "mode": "check", "question": "Is r^2 an element?"},
    )
    assert response.status_code == 504
    body = response.json()
    assert "timed out" in body["detail"].lower()
    assert "Traceback" not in str(body)
    assert "secret" not in str(body).lower()
