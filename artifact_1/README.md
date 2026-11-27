# Artifact 1 — Finite Group Explorer

Artifact 1 is implemented as an interactive React + TypeScript frontend backed by a Python + FastAPI mathematical engine.

## Modules

1. **Cyclic groups `Z_n`** — modular addition, identity, inverse, element order `n / gcd(a,n)`, generators, Euler's totient, and order distribution.
2. **Finite abelian groups** — component-wise direct products, group order, identity, inverses, element orders, classification by invariant factors and elementary divisors, and structural comparison.
3. **Permutation groups `S_n` and `A_n`** — one-line mappings, cycle notation/type, composition, inverse, order, parity/sign, and group-element filtering. The UI includes worked examples for `S3`, `S4`, `S5`, and an order-6 element in `S5`.
4. **Dihedral groups `D_n`** — the convention is `|D_n| = 2n`; rotations, reflections, products, inverses, element orders, center, defining relations, and an interactive polygon.
5. **Cayley tables** — computed tables for cyclic, finite abelian direct-product, dihedral, and permutation groups. Permutation tables support `S3` and `S4`.

## Mathematical conventions and safeguards

- Permutation composition is `σ ∘ τ`: apply `τ` first, then `σ`.
- Dihedral elements use `r_k = r^k` and `s_k = s r^k`, with `r^n=e`, `s²=e`, and `srs=r⁻¹`. On vertices labeled modulo `n`, the backend action is `r_k(i)=i+k` and `s_k(i)=-i-k`.
- Full Cayley tables are capped at 144 elements.
- Direct products support up to six cyclic factors, each modulus at most 360, with at most 5,000 elements.
- Abelian-group classification accepts orders up to 10,000.
- Permutation analysis accepts degree at most 8; the interactive examples focus on degrees 3–5. Full symmetric-group API enumeration returns all permutations and grows factorially.

## Run and verify

See the root [README](../README.md), [backend instructions](../backend/README.md), and [frontend instructions](../frontend/README.md). The backend tests are described in [tests/README](../tests/README.md).
