import os
from typing import Literal

import httpx
from google import genai
from google.genai import errors, types


GEMINI_FREE_TIER_MODEL = "gemini-3.5-flash-lite"
MAX_HISTORY_MESSAGES = 6
MAX_HISTORY_MESSAGE_CHARS = 1200
MAX_OUTPUT_TOKENS = 700

TutorTopic = Literal[
    "group-fundamentals",
    "cyclic",
    "abelian",
    "permutations",
    "dihedral",
]
TutorMode = Literal[
    "explain",
    "hint",
    "step-by-step",
    "check",
    "generate",
]


LESSON_CONTEXT = {
    "group-fundamentals": (
        "A group has closure, associativity, an identity, and an inverse for every "
        "element. In a Cayley table, the identity row and column reproduce the "
        "labels, and each row and column contains every element once. In addition "
        "modulo 3, 1 and 2 are inverses because both sums equal 0; associativity "
        "must still be established separately."
    ),
    "cyclic": (
        "The additive group Z_n consists of residues 0 through n-1 under addition "
        "modulo n, with identity 0. ord(a)=n/gcd(a,n), and a generates Z_n "
        "exactly when gcd(a,n)=1; the number of generators is phi(n). For example, "
        "ord(8) in Z_12 is 3, while 5 generates Z_12. Every cyclic group is abelian."
    ),
    "abelian": (
        "An abelian group has ab=ba for every pair. In a direct product, "
        "(g,h)(g',h')=(gg',hh') and ord(g,h) is the lcm of the coordinate orders. "
        "For example, Z_2 x Z_3 is cyclic since (1,1) has order 6, whereas Z_4 "
        "and Z_2 x Z_2 are not isomorphic because their element orders differ. "
        "Finite abelian groups have unique invariant-factor decompositions."
    ),
    "permutations": (
        "This project composes permutations right first: (sigma compose tau)(x)="
        "sigma(tau(x)). The order of a permutation is the lcm of its disjoint "
        "cycle lengths. A k-cycle has sign (-1)^(k-1). For example, "
        "(1 2 3) compose (1 2) is (1 3), and (1 2 3)(4 5) has order 6 and is odd."
    ),
    "dihedral": (
        "This project uses |D_n|=2n, with n rotations and n reflections. For a "
        "rotation r and reflection s: r^n=e, s^2=e, and srs=r^-1. Rotations "
        "r^k have order n/gcd(n,k); every reflection has order 2. In D_6, r^2 "
        "has order 3, r^3 has order 2, and the center is {e,r^3}."
    ),
}

MODE_INSTRUCTIONS = {
    "explain": (
        "Explain the concept in simple Algebra II language. Use a small relevant "
        "example and define symbols and terminology."
    ),
    "hint": (
        "Give one useful, progressive hint without revealing a complete solution. "
        "Invite the student to try the next step."
    ),
    "step-by-step": (
        "Guide the student through small logical steps and explain why each step "
        "is taken. Keep the student involved rather than skipping to the result."
    ),
    "check": (
        "If the student has not provided an attempt, ask them to share their "
        "reasoning. Otherwise respond constructively to their specific reasoning, "
        "identify what is correct, and guide corrections."
    ),
    "generate": (
        "Create a few suitable group theory practice questions for the selected "
        "topic. Put questions first and clearly separate answer sketches under "
        "an 'Answers (try the questions first)' heading."
    ),
}


class TutorServiceError(Exception):
    def __init__(self, public_message: str, status_code: int = 502):
        super().__init__(public_message)
        self.public_message = public_message
        self.status_code = status_code


class TutorProvider:
    def enabled(self) -> bool:
        return os.getenv("AI_TUTOR_ENABLED", "false").strip().lower() in {"1", "true", "yes", "on"}

    def status(self) -> dict:
        enabled = self.enabled()
        return {
            "enabled": enabled,
            "providerConfigured": bool(enabled and os.getenv("GEMINI_API_KEY", "").strip()),
        }

    def chat(
        self,
        topic: TutorTopic,
        mode: TutorMode,
        question: str,
        history: list[dict],
    ) -> dict:
        if not self.enabled():
            raise TutorServiceError(
                "The AI tutor is disabled. Reviewed lessons and practice remain available.",
                503,
            )

        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key:
            raise TutorServiceError(
                "The AI tutor is unavailable because its Gemini API key is not configured.",
                503,
            )

        instructions = (
            "You are a student-friendly Algebra II tutor focused on finite group theory. "
            "Teach accurately in clear, age-appropriate language, explain notation, and "
            "encourage independent reasoning. Ground explanations in the supplied "
            "curated lesson facts. Show arithmetic and group-operation steps explicitly; "
            "do not invent facts or claim that a calculation was checked by software. "
            "If a question is ambiguous or beyond these facts, ask a clarifying question "
            "or state uncertainty rather than guessing. "
            f"Selected topic: {topic}. "
            f"Curated lesson context: {LESSON_CONTEXT[topic]} "
            f"Mode instructions: {MODE_INSTRUCTIONS[mode]}"
        )
        recent_history = history[-MAX_HISTORY_MESSAGES:]
        contents = [
            types.Content(
                role="model" if item["role"] == "tutor" else "user",
                parts=[types.Part(text=item["content"][-MAX_HISTORY_MESSAGE_CHARS:])],
            )
            for item in recent_history
        ]
        contents.append(types.Content(role="user", parts=[types.Part(text=question)]))

        try:
            timeout_seconds = max(
                1.0,
                min(60.0, float(os.getenv("AI_PROVIDER_TIMEOUT_SECONDS", "20"))),
            )
        except (TypeError, ValueError):
            timeout_seconds = 20.0

        try:
            http_options = types.HttpOptions(
                timeout=int(timeout_seconds * 1000),
                retry_options=types.HttpRetryOptions(attempts=1),
            )
            config = types.GenerateContentConfig(
                system_instruction=instructions,
                max_output_tokens=MAX_OUTPUT_TOKENS,
                temperature=0.2,
            )
            with genai.Client(api_key=api_key, http_options=http_options) as client:
                response = client.models.generate_content(
                    model=GEMINI_FREE_TIER_MODEL,
                    contents=contents,
                    config=config,
                )
        except httpx.TimeoutException:
            raise TutorServiceError("The Gemini tutor timed out. Please retry.", 504)
        except errors.APIError as exc:
            if exc.code in (401, 403):
                raise TutorServiceError(
                    "Gemini rejected the API key or project configuration. Please contact the project administrator.",
                    503,
                )
            if exc.code == 429:
                raise TutorServiceError(
                    "The Gemini free-tier quota is temporarily exhausted. Please wait and try again; the tutor will not switch to a paid model.",
                    503,
                )
            if exc.code >= 500:
                raise TutorServiceError("Gemini is temporarily unavailable. Please retry.", 503)
            raise TutorServiceError(
                "Gemini could not process this request. Please contact the project administrator.",
                503,
            )
        except httpx.TransportError:
            raise TutorServiceError("Gemini is temporarily unavailable. Please retry.", 503)

        if response is None or not hasattr(response, "text"):
            raise TutorServiceError("The AI tutor returned an invalid response. Please retry.", 502)
        try:
            answer = response.text
        except ValueError:
            answer = None
        if not isinstance(answer, str):
            raise TutorServiceError("The AI tutor returned an invalid response. Please retry.", 502)
        if not answer.strip():
            raise TutorServiceError("The AI tutor returned an empty response. Please retry.", 502)

        return {"message": answer.strip()[:4000], "topic": topic, "mode": mode}


tutor_provider = TutorProvider()
