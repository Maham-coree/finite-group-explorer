# Algebra II — Finite Group Explorer

Artifact 1 is a mathematics-focused web application for exploring finite groups. It uses a separately runnable React/Vite/TypeScript frontend and Python/FastAPI backend. Group calculations are performed by reusable backend math modules; the frontend requests and visualizes those results.

## Architecture

```text
backend/
  api/routes/       FastAPI endpoints and request validation
  math_engine/      cyclic, abelian, permutation, dihedral, Cayley algorithms
  tests/            pytest math-engine and API tests
frontend/
  src/App.tsx       application shell and module views
  src/services/api.ts centralized API client
  src/styles.css    responsive dark scientific theme
artifact_1/         scope, conventions, and safeguards
tests/              test-suite guide
report/             implementation and verification summary
```

## Implemented modules

- **Cyclic `Z_n`:** elements, addition mod `n`, identity, inverses, orders, generators, Euler's `φ(n)`, distribution chart.
- **Finite abelian groups:** cyclic direct products, componentwise operations, orders/inverses, classification in invariant-factor and elementary-divisor forms, and isomorphism comparison based on canonical structure.
- **Permutations:** mapping/cycle views, inverse, order, parity, `S_n`/`A_n`, filtered and paginated group elements, composition `σ ∘ τ` (apply `τ` first), backend-generated worked examples for `S3`, `S4`, `S5`, and an order-6 element in `S5`.
- **Dihedral `D_n`:** rotations/reflections, group operation, orders/inverses, center, relations, and interactive polygon vertex actions computed by the backend. Convention: `|D_n|=2n`, `r_k(i)=i+k`, and `s_k(i)=-i-k (mod n)`.
- **Cayley analyzer:** computed cyclic, abelian, dihedral, `S3`, and `S4` tables with identity/inverse/closure checks and inspectable cells.

## Start the backend

Run commands from the **project root** (the folder containing `backend`, `frontend`, and this README). In this workspace, the root is nested one level below the Downloads folder:

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy'
py -3.13 -m venv .venv  # First-time setup only; the project-local environment is now created.
.\.venv\Scripts\python.exe -m pip install -r .\backend\requirements.txt
Set-Location .\backend
..\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Base URL: http://127.0.0.1:8000 · Interactive OpenAPI docs: http://127.0.0.1:8000/docs

## Start the frontend

In a second PowerShell terminal, start from the same project root:

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy'
Set-Location .\frontend
# First-time setup or after package-lock.json changes only
npm install
npm run dev
```

Open http://localhost:5173. The default API URL is `http://127.0.0.1:8000`; override it with `VITE_API_URL` in `frontend/.env`.
The frontend is React + Vite + TypeScript and requires Node.js (which includes npm). Python virtual-environment activation does not install or provide npm. If `node` or `npm` is not recognized, check the terminal PATH before reinstalling; this workspace has Node.js under `C:\Program Files\nodejs`. The audit used a process-local PATH update and did not change system PATH.

## API routes

- `GET /api/health`
- `GET /api/cyclic`, `/api/cyclic/operation`, `/api/cyclic/totient`
- `GET /api/abelian/classify`; `POST /api/abelian/product`, `/api/abelian/compare`
- `POST /api/permutations/analyze`, `/api/permutations/compose`
- `GET /api/permutations/symmetric`, `/api/permutations/examples`, `/api/permutations/order-six-example`
- `GET /api/dihedral`, `/api/dihedral/operation`, `/api/dihedral/vertex-action`
- `POST /api/cayley` with group types `cyclic`, `abelian`, `dihedral`, and `permutation`
- `GET /api/real-life-problem/details`
- `POST /api/real-life-problem/calculate` and `/api/real-life-problem/generate`

## Phase 3 — Real-life permutation application

The **Real-Life Applications of Permutations** page demonstrates assigning five students to three distinct presentation roles. It explains factorials and why order matters, then calculates and generates the `5P3 = 5! / 2! = 60` valid assignments. Custom student/role names, case-insensitive duplicate validation, search, student filtering, pagination, and a random valid assignment are supported.

The reusable Python implementation is in `backend/math_engine/presentation_arrangements.py`, with the public Phase 3 module at `real_life_problem/presentation_arrangements.py`. The API owns the calculations; the React page consumes it using the existing centralized client. See the [Phase 3 guide](real_life_problem/README.md) for the manual solution, API schemas, and examples.

## Tests and build

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy\backend'
..\.venv\Scripts\python.exe -m pytest tests -q
```

The backend tests cover Artifact 1 and Phases 3–4. Phase 4 adds focused coverage in `backend/tests/test_cyclic_groups.py`, `backend/tests/test_permutations.py`, and `backend/tests/test_dihedral_groups.py`. These tests check valid and invalid inputs, group identities and inverses, element orders, permutation parity, and operation properties including associativity. Latest full-suite result: **84 passed**, with one non-failing Starlette/AnyIO deprecation warning.

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy\frontend'
npm run build
```

The production build includes a large-bundle advisory because React, Recharts, and KaTeX are bundled together; it does not fail the build.

## Limits

- Cayley tables are restricted to at most 144 elements; permutation Cayley tables are limited to `S3` and `S4`.
- Direct-product exploration is limited to six factors, each modulus at most 360, and at most 5,000 elements.
- Finite-abelian classification accepts group order up to 10,000.
- Permutation analysis accepts degree through 8. Full `S_n` enumeration is factorial; the UI focuses on `S3`–`S5`, and API enumeration responses should remain limited to manageable degrees.
- Real-life API inputs allow up to 32 students and 10 roles. Generated assignment responses are capped at 10,000; formula-only calculation does not materialize every assignment.
