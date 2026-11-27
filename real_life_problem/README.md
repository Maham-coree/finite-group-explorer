# Phase 3 — Student Arrangement and Presentation Role Assignment

## Problem statement

A teacher must assign five students—Ali, Sara, Ahmed, Ayesha, and Hamza—to three distinct presentation roles: Introduction, Main Explanation, and Conclusion. Each role receives exactly one student, no student may receive multiple roles, and two students may remain unassigned.

**Question:** How many role assignments are possible?

## Mathematical concepts

A **permutation** is an ordered selection. Here, order matters because a student assigned to Introduction is not interchangeable with a student assigned to Conclusion. Repetition is not allowed because each student may fill only one role.

A **factorial** is the product of the positive integers through a given integer: `n! = n × (n−1) × ... × 1`, with `0! = 1`.

A combination would only select three students and would not record which student receives which role, so a permutation is the appropriate model.

## Given information and manual solution

- Students: `n = 5`
- Distinct roles: `r = 3`
- Repetition: not allowed
- Order: matters

The permutation formula is:

```text
nPr = n! / (n-r)!
5P3 = 5! / (5-3)!
    = 5! / 2!
    = 120 / 2
    = 60 arrangements
```

The same result can be seen as `5 × 4 × 3`: five choices for Introduction, four remaining choices for Main Explanation, and three remaining choices for Conclusion.

## Python implementation

`backend/math_engine/presentation_arrangements.py` contains the reusable calculation engine. The public Phase 3 module at `real_life_problem/presentation_arrangements.py` re-exports its API. It provides:

- `factorial` and `n_permutations_r` for the mathematical formula.
- `count_arrangements` for the formula-based count.
- `generate_assignments` using `itertools.permutations`.
- Name normalization and validation, including case-insensitive duplicate checks.
- Per-assignment no-repeat checks, whole-list uniqueness checks, and formula/enumeration comparison.
- `format_assignments` and structured calculation details.
- Custom student and role names; generation is capped at 10,000 assignments to keep responses manageable.

## API

The FastAPI application exposes:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/real-life-problem/details` | Lesson concepts, default calculation, and two distinct samples |
| POST | `/api/real-life-problem/calculate` | Validate names and return nPr calculation details |
| POST | `/api/real-life-problem/generate` | Return ordered role-to-student mappings |

Both POST requests accept optional `students` and `roles` arrays. If omitted, the five students and three roles above are used. API requests support up to 32 students and 10 roles; assignment generation is capped at 10,000 results. Invalid, duplicate, or infeasible inputs return HTTP 422.

Example generation response shape:

```json
{
  "total_count": 60,
  "calculation": { "n": 5, "r": 3, "result": 60 },
  "verification": { "formula_count": 60, "generated_count": 60, "matches": true },
  "assignments": [
    { "number": 1, "mapping": {
      "Introduction": "Ali",
      "Main Explanation": "Sara",
      "Conclusion": "Ahmed"
    } }
  ]
}
```

## Frontend usage

Run the existing backend and frontend as described in the root, [backend](../backend/README.md), and [frontend](../frontend/README.md) instructions. Open the **Real-life** navigation item. The page calculates custom inputs through the API, offers all assignments with search and filtering/pagination, and can display a random valid assignment. Inputs are comma-separated; duplicate names are rejected case-insensitively. Reset restores the default scenario.

## Connection to Artifact 1

The symmetric group `S5` contains all `5! = 120` permutations of the five students. The presentation problem uses three ordered role slots, so it counts ordered partial assignments rather than every full permutation: `5P3 = 60`. This demonstrates how permutation theory in Artifact 1 models a practical role-allocation problem.

## Testing and conclusion

Run the backend tests from `backend/`:

```powershell
python -m pytest tests -q
```

The tests cover the default count of 60, assignment length and uniqueness, no repeated student, formula/enumeration agreement, custom names, invalid inputs, and all three API endpoints. The default result is **60 different assignments**.
