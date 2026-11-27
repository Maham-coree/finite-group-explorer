from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from math_engine.abelian_groups import compare_groups, direct_product, finite_abelian_types

router = APIRouter(prefix="/api/abelian", tags=["abelian"])


class ProductRequest(BaseModel):
    factors: list[int] = Field(min_length=1, max_length=6)


class CompareRequest(BaseModel):
    left: list[int] = Field(min_length=1, max_length=6)
    right: list[int] = Field(min_length=1, max_length=6)


@router.get("/classify")
def classify(n: int = Query(..., ge=1, le=10000)):
    try:
        types = finite_abelian_types(n)
        return {"n": n, "count": len(types), "types": types}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.post("/product")
def product(payload: ProductRequest):
    try:
        return direct_product(payload.factors)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.post("/compare")
def compare(payload: CompareRequest):
    try:
        return compare_groups(payload.left, payload.right)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
