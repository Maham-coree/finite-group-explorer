# Artifact 1 Tests

The backend suite uses pytest and FastAPI's `TestClient`. It covers mathematical-engine behavior and API status codes/response data for Artifact 1 and Phase 3.

Run from the backend directory:

```powershell
python -m pytest tests -q
```

The suite includes:

- Cyclic group orders, inverses, generators, totients, and invalid bounds.
- Abelian direct products, invariant/elementary-divisor forms, all six groups of order 72, structural isomorphism checks, and size limits.
- Permutation composition convention and stepwise images, identity/inverses, cycles, order, parity, and `S3`/`S4`/`S5` and alternating-group counts.
- The order-6 permutation in `S5`.
- Dihedral products, relations, centers for odd/even polygon sizes, and constraints.
- Dihedral vertex actions agree with the group multiplication convention.
- Cayley closure, identity, inverses, permutation labels/products, `S3` and `S4` table sizes, and safeguards.
- Phase 3 factorial and nPr values, the default 60 assignments, custom names, role mapping validity, non-repetition, uniqueness, formula/enumeration agreement, invalid inputs, and the details/calculate/generate endpoints.
- Successful and invalid FastAPI requests, including new composition, worked-example, and permutation Cayley APIs.

The exact count may change as focused regression cases are added; the command output is the authoritative current result.
