# Frontend

React + Vite + TypeScript interface for the Finite Group Explorer, using a centralized FastAPI client, Recharts, KaTeX, and Lucide icons.

## Setup

```powershell
Set-Location 'C:\Users\sahar com\Downloads\Algebra-II-Project - Copy\Algebra-II-Project - Copy\frontend'
# First-time setup or after package-lock.json changes only
npm install
npm run dev
```

The interface runs at http://localhost:5173 and expects the API at http://127.0.0.1:8000.
Set `VITE_API_URL` in `.env` if the backend uses another address.
Node.js (which includes npm) must be available on the terminal PATH. If `node` or `npm` is not recognized, check whether Node is installed before reinstalling it; this workspace's installation is under `C:\Program Files\nodejs`. `.env.example` documents the default API URL; copy it to `.env` only if you need to override that default.

## Workspaces

- Overview and navigation across the six modules.
- Cyclic group element ring, generators, operation, and order chart.
- Finite-abelian classification/direct products and editable structural comparison.
- Permutation mapping analyzer, composition with step-by-step images, filters/pagination for `S3`–`S5`, and worked examples.
- Dihedral polygon symmetry controls and group data.
- Cayley tables for cyclic, abelian, dihedral, `S3`, and `S4`, including selected operation inspection.
- Real-life permutation application for assigning students to presentation roles, with backend-calculated custom counts, generated assignment cards, search, filtering, pagination, and random assignment selection.

All displayed computations and example group data come from backend endpoints. Permutation composition uses `σ ∘ τ`, applying `τ` first.
The Phase 3 page is available at `/real-life-problem` and uses the existing centralized API client for `/api/real-life-problem/details`, `/calculate`, and `/generate`.

## Verify

```powershell
npm run build
```

Latest Phase 3 audit: `npm ls --depth=0` found all declared frontend packages, and `npm run build` passed both `tsc -b` and Vite 6.4.6. Vite emitted a non-fatal large-chunk advisory (the JavaScript bundle is about 894 kB minified). In this workspace Node/npm were invoked from `C:\Program Files\nodejs` with a process-local PATH; system PATH was not changed.
