# Artifact 1 Implementation Summary

This folder documents the completed Phase 2 Artifact 1 deliverable. The implementation is the finite-group explorer described in the root [README](../README.md).

## Phase 3 — Student arrangement and presentation-role assignment

The existing application now includes a dedicated real-life permutation workspace. It models five students assigned to three distinct roles with no repetition:

```text
5P3 = 5! / (5-3)! = 120 / 2 = 60
```

The backend math engine calculates the formula, generates ordered mappings with `itertools.permutations`, validates unique names and student assignments, and exposes details, calculate, and generate endpoints. The React page supports custom inputs, live API recalculation, generated results with search/filter/pagination, and random valid assignments. The module-level explanation and run instructions are in [real_life_problem/README.md](../real_life_problem/README.md).

### Phase 3 verification

- Backend: project-local Python 3.13 virtual environment — **84 passed** across Phases 2–4.
- Phase 4 tests: added `backend/tests/test_cyclic_groups.py`, `backend/tests/test_permutations.py`, and `backend/tests/test_dihedral_groups.py`. They cover outputs and invalid inputs, identity/inverse behavior, element orders, parity, and group operation properties. The complete suite passes with one non-failing Starlette/AnyIO deprecation warning.
- Frontend: `npm ls --depth=0` confirmed declared dependencies; `npm run build` passed TypeScript (`tsc -b`) and Vite 6.4.6. A non-fatal large-chunk advisory remains for the approximately 894 kB minified JavaScript bundle.
- Browser: all six workspaces rendered; 26 API requests returned HTTP 200; no browser console errors, page errors, or failed requests. Phase 3 default (60), custom (24), pagination, search, random assignment, and reset were exercised.
- Post-fix Phase 3 browser audit: immediate-load generation remains stable; duplicate names and fewer students than roles are blocked without invalid API responses. Pagination, search, random assignment, and reset passed; all 8 API responses in this focused run returned HTTP 200 with no console/page errors or failed requests.
- Node.js/npm were installed under `C:\Program Files\nodejs` but not on the initial terminal PATH. The build was run by adding that directory to the build process PATH only; no system PATH was changed.
- Default API and engine result: **60 arrangements**.

## Deliverable summary

- Separate React/Vite/TypeScript frontend and FastAPI/Python backend.
- Five Artifact 1 group-exploration workspaces: cyclic, finite abelian, permutation, dihedral, and Cayley-table exploration; Phase 3 adds the sixth real-life application workspace.
- Backend-computed group operations, classifications, cycle decompositions, element orders, parity, and isomorphism decisions.
- Responsive interface, Recharts order distributions, KaTeX formulas, polygon symmetry visualization, and filtered/paginated permutation lists.

## Phase 2 verification snapshot

- Backend command: `python -m pytest tests -q`
- Phase 2 baseline result: **35 passed** before Phase 3 tests were added; latest combined Phase 2–4 result is recorded above.
- Frontend command: `npm run build`
- Most recently verified result: TypeScript check and Vite production build succeeded.

## Artifact 1 scope and limits

These limits describe the Artifact 1 group explorer. Full symmetric-group enumeration is factorial and limited to degree 8 by the API; interactive worked examples cover `S3` through `S5`. Cayley tables are limited to groups of at most 144 elements, and permutation tables to `S3` and `S4`. Phase 3 generation is capped at 10,000 assignments.
