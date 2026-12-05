import ipaddress
import os
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from api.services.tutor_service import TutorServiceError, tutor_provider
from api.services.tutor_rate_limiter import (
    RateLimitStorageUnavailable,
    tutor_rate_limiter,
)

router = APIRouter(prefix="/api/tutor", tags=["tutor"])

Topic = Literal["group-fundamentals", "cyclic", "abelian", "permutations", "dihedral"]
Mode = Literal["explain", "hint", "step-by-step", "check", "generate"]


class HistoryMessage(BaseModel):
    role: Literal["user", "tutor"]
    content: str = Field(min_length=1, max_length=2000)


class TutorRequest(BaseModel):
    topic: Topic
    mode: Mode
    question: str = Field(min_length=1, max_length=2000)
    history: list[HistoryMessage] = Field(default_factory=list, max_length=12)


class TutorResponse(BaseModel):
    message: str
    topic: Topic
    mode: Mode


@router.get("/status")
def status():
    return {
        **tutor_provider.status(),
        "rateLimitActive": tutor_rate_limiter.active(),
        "rateLimitMode": tutor_rate_limiter.mode(),
    }


@router.post("/chat", response_model=TutorResponse)
def chat(payload: TutorRequest, request: Request):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Question must not be empty.")
    history = []
    for item in payload.history:
        content = item.content.strip()
        if not content:
            raise HTTPException(status_code=422, detail="History messages must not be empty.")
        history.append({"role": item.role, "content": content})

    if tutor_provider.enabled():
        forwarded_for = request.headers.get("x-forwarded-for", "") if os.getenv("VERCEL") == "1" else ""
        client_ip = forwarded_for.split(",", 1)[0].strip()
        if not client_ip and request.client:
            client_ip = request.client.host
        try:
            client_ip = str(ipaddress.ip_address(client_ip))
            decision = tutor_rate_limiter.check(client_ip)
        except (ValueError, RateLimitStorageUnavailable):
            raise HTTPException(
                status_code=503,
                detail="The tutor is temporarily unavailable because request protection could not be reached.",
            )
        if not decision.allowed:
            raise HTTPException(
                status_code=429,
                detail="You have reached the tutor request limit. Please wait before trying again.",
                headers={"Retry-After": str(decision.retry_after_seconds)},
            )

    try:
        return tutor_provider.chat(payload.topic, payload.mode, question, history)
    except TutorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.public_message)
