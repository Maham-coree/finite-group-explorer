from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from math import lcm
from math_engine.permutation_groups import (
    compose, composition_steps, permutation_data, symmetric_data,
)

router = APIRouter(prefix="/api/permutations", tags=["permutations"])


class PermutationRequest(BaseModel):
    permutation: list[int] = Field(min_length=1, max_length=8)


class CompositionRequest(BaseModel):
    left: list[int] = Field(min_length=1, max_length=8)
    right: list[int] = Field(min_length=1, max_length=8)


@router.post("/analyze")
def analyze(payload: PermutationRequest):
    try:
        return permutation_data(payload.permutation)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/symmetric")
def symmetric(n: int = 4, alternating: bool = False):
    try:
        return symmetric_data(n, alternating)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.post("/compose")
def composition(payload: CompositionRequest):
    try:
        left = payload.left
        right = payload.right
        result = compose(left, right)
        return {
            "left": permutation_data(left),
            "right": permutation_data(right),
            "result": permutation_data(result),
            "convention": "left ∘ right: apply right first, then left.",
            "steps": composition_steps(left, right),
        }
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/order-six-example")
def order_six_example():
    group = symmetric_data(5)
    example = next(
        item for item in group["elements"]
        if item["order"] == 6 and item["cycle_notation"] == "(1 2 3)(4 5)"
    )
    analysis = permutation_data(example["permutation"])
    cycle_lengths = [len(cycle) for cycle in analysis["cycles"]]
    verified_order = lcm(*cycle_lengths)
    odd_cycle_lengths = [length for length in cycle_lengths if length % 2 == 0]
    return {
        **analysis,
        "cycle_lengths": cycle_lengths,
        "lcm": verified_order,
        "order_verification": f"lcm({', '.join(map(str, cycle_lengths))}) = {verified_order}.",
        "parity_explanation": (
            f"The {len(odd_cycle_lengths)} even-length cycle(s) contribute odd parity, "
            f"so the permutation is {'odd' if analysis['parity']['odd'] else 'even'}."
        ),
    }


@router.get("/examples")
def worked_examples():
    return {
        "groups": {
            str(n): symmetric_data(n)
            for n in (3, 4, 5)
        },
        "order_six": order_six_example(),
        "structure_notes": {
            "S_3": "S_3 has order 6 and is isomorphic to D_3; it is non-abelian.",
            "S_4": "A_4 is the index-2 subgroup of even permutations in S_4, so |A_4| = 12.",
            "S_5": "S_5 has 120 elements, split equally into 60 even and 60 odd permutations.",
        },
    }
