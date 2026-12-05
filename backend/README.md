# Backend

Python 3.10+ and FastAPI service for Artifact 1. The route layer validates requests and delegates all group calculations to `math_engine/`.

## Setup

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy'
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r .\backend\requirements.txt
```

## Run

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy\backend'
..\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

API: http://127.0.0.1:8000

OpenAPI: http://127.0.0.1:8000/docs

## Implemented engine

- `cyclic_groups.py` — modular groups, totients, orders, generators.
- `abelian_groups.py` — direct products, finite-abelian classification, canonical invariant factors, isomorphism comparison.
- `permutation_groups.py` — composition (`left ∘ right`, right applied first), cycles, orders, parity, Sₙ/Aₙ.
- `dihedral_groups.py` — `D_n` with order `2n`, products, orders, center, and vertex actions consistent with `r_k(i)=i+k`, `s_k(i)=-i-k` modulo `n`.
- `group_tables.py` — computed Cayley tables, including `S3` and `S4`.
- `presentation_arrangements.py` — factorials, nPr, assignment validation, and `itertools.permutations` generation for Phase 3.

## REST endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Service health |
| GET | `/api/cyclic` | Cyclic group data |
| GET | `/api/cyclic/operation` | Modular addition |
| GET | `/api/cyclic/totient` | Euler totient |
| GET | `/api/abelian/classify` | Classify abelian groups of an order |
| POST | `/api/abelian/product` | Explore a direct product |
| POST | `/api/abelian/compare` | Compare canonical abelian structures |
| POST | `/api/permutations/analyze` | Analyze one permutation |
| POST | `/api/permutations/compose` | Compose two permutations and return pointwise steps |
| GET | `/api/permutations/symmetric` | Enumerate `S_n` or `A_n` (degree ≤ 8) |
| GET | `/api/permutations/examples` | Worked data for `S3`, `S4`, `S5`, and order-6 example |
| GET | `/api/permutations/order-six-example` | Order-6 `S5` demonstration |
| GET | `/api/dihedral` | `D_n` data |
| GET | `/api/dihedral/operation` | Dihedral multiplication |
| GET | `/api/dihedral/vertex-action` | Induced action of a dihedral element on polygon vertex indices |
| POST | `/api/cayley` | Cayley table, including `S3`/`S4` |
| GET | `/api/real-life-problem/details` | Default calculation and mathematical lesson details |
| POST | `/api/real-life-problem/calculate` | Formula calculation for supplied or default names |
| POST | `/api/real-life-problem/generate` | Ordered student-role assignments and total |
| GET | `/api/tutor/status` | Tutor activation/configuration status (never returns credentials) |
| POST | `/api/tutor/chat` | AI tutoring through Gemini's free-tier API |

## AI tutor configuration

The tutor is disabled by default. Keep `AI_TUTOR_ENABLED=false` until the project
owner has confirmed the free Gemini tier, Google terms and data use, and any
required parent/guardian consent. Create a Gemini API key in Google AI Studio for
a project with **no billing account attached**. Configure these variables only
in the Vercel **backend service** environment:

- `AI_TUTOR_ENABLED=true`
- `GEMINI_API_KEY` — secret Gemini API key; never put it in frontend/Vite variables
- `AI_PROVIDER_TIMEOUT_SECONDS` — request timeout (default 20 seconds, capped at 60)
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — optional private REST
  credentials for shared request limiting; keep both in the backend service only.

The safe variable-name template is in `tutor.env.example`. Do not commit populated
environment files. The backend uses Google's official `google-genai` SDK and a
fixed allow-listed model, `gemini-3.5-flash-lite`, which Google's current pricing
page lists as free of charge on the Standard free tier. The model is not
configurable, there is no paid-model fallback, and Google Search/tools are not
enabled. Output is capped at 700 tokens, at most six recent messages are sent
(each clipped to 1,200 characters), SDK retries are disabled, and the request
timeout defaults to 20 seconds (capped at 60). No Gemini call is made unless the
switch, backend key, and an active rate limiter are present.

The Gemini API free tier has usage quotas that vary by project/model and may be
exhausted; check active quotas in Google AI Studio. A quota error is shown as a
friendly message and does not trigger a retry against another model or a paid
tier. Keep billing unattached: Google states that free-tier prompts may be used
to improve its products, so do not submit personal or sensitive information and
obtain required consent before enabling this feature. Pricing, model access, and
terms can change; verify them before activation.

The public tutor endpoint always applies rate limiting. When both valid Upstash
credentials are present it uses an atomic, shared Redis limiter: up to 6
requests per minute and 25 per hour per client IP. Client identifiers are
HMAC-hashed before storage; counters are shared across serverless instances and
expire automatically. Upstash is optional.

Without usable Upstash URL/token configuration, the service automatically uses
a bounded in-memory limiter with the same per-IP limits. It stores at most
10,000 client records per backend process; while full, new untracked clients are
denied until an inactive record expires, rather than bypassing protection.
These fallback counters are **per process/server instance** and are not shared
across Vercel instances, so a client may receive separate allowances on
different instances. The `/api/tutor/status` response explicitly reports
`rateLimitActive` and `rateLimitMode` (`instance` or `shared`), and the Tutor UI
discloses when the instance-local fallback is active.

If a configured Upstash service becomes unreachable or rejects a request, the
endpoint fails closed with a friendly error; it does not silently switch to a
fresh local quota. Vercel's `x-forwarded-for` header supplies the client IP.
The limit is IP-based, so students sharing a network also share the same
allowance on any one instance.

Upstash currently offers a $0 free database tier with 250 MB storage, 10 GB
monthly bandwidth, and 500,000 monthly commands. It is optional; the local
fallback requires no added service or dependency. If choosing Upstash, keep the
database on its free tier and do not add a payment card; Upstash states that
adding a card upgrades the database to pay-as-you-go. If the free quota is
exhausted or the configured service is unavailable, tutor requests fail closed.
Verify current limits before setup. No database has been provisioned by this
change.

For an authorized live smoke test, first complete the approvals above, add the
backend-only Gemini key in Vercel, optionally add free-tier Upstash values, then
set `AI_TUTOR_ENABLED=true` and redeploy manually. Check `/api/tutor/status` for
`enabled`, `providerConfigured`, and `rateLimitActive` being true, and inspect
`rateLimitMode` to see which limiter is active. From the Tutor page, submit one
harmless group theory question and verify the actual reply; then submit enough
requests to verify the 429 limit and `Retry-After`. Never paste credentials into
chat or frontend configuration. No live Gemini request has been made from this
repository.

## Computational limits

- Full Cayley tables: maximum 144 group elements.
- Permutation Cayley tables: `S3` and `S4` only.
- Direct products: ≤6 cyclic factors, each modulus ≤360, total order ≤5,000.
- Abelian classification: order ≤10,000.
- Permutation operations/enumeration: degree ≤8. Enumeration has factorial output size; avoid requesting large degrees.
- Phase 3 API inputs allow up to 32 students and 10 roles; names must be unique and non-empty, and roles cannot outnumber students. Assignment generation is capped at 10,000 results.

## Test

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy\backend'
..\.venv\Scripts\python.exe -m pytest tests -q
```

The expanded test suite includes math-engine, Phase 3 validation/generation, and FastAPI `TestClient` tests.
