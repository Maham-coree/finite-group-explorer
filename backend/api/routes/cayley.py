from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal
from math_engine.group_tables import cayley_table

router = APIRouter(prefix="/api/cayley", tags=["cayley"])


class CayleyRequest(BaseModel):
    group_type: Literal["cyclic", "abelian", "dihedral", "permutation"]
    parameter: int = Field(ge=1)
    factors: list[int] | None = Field(default=None, max_length=6)


@router.post("")
def table(payload: CayleyRequest):
    try:
        return cayley_table(
            payload.group_type,
            payload.parameter,
            payload.factors,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
