from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from math_engine.presentation_arrangements import (
    DEFAULT_ROLES,
    DEFAULT_STUDENTS,
    calculation_details,
    compare_formula_and_generated,
    generate_assignments,
    lesson_details,
)

router = APIRouter(prefix="/api/real-life-problem", tags=["real-life problem"])


class ArrangementRequest(BaseModel):
    students: list[str] = Field(default_factory=lambda: list(DEFAULT_STUDENTS), min_length=1, max_length=32)
    roles: list[str] = Field(default_factory=lambda: list(DEFAULT_ROLES), min_length=1, max_length=10)


@router.get("/details")
def details():
    return lesson_details()


@router.post("/calculate")
def calculate(payload: ArrangementRequest):
    try:
        return calculation_details(payload.students, payload.roles)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/generate")
def generate(payload: ArrangementRequest):
    try:
        assignments = generate_assignments(payload.students, payload.roles)
        details = calculation_details(payload.students, payload.roles)
        return {
            "total_count": len(assignments),
            "calculation": details,
            "verification": compare_formula_and_generated(
                payload.students, payload.roles, assignments
            ),
            "assignments": [
                {"number": index, "mapping": assignment}
                for index, assignment in enumerate(assignments, start=1)
            ],
        }
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
