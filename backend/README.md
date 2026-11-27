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
