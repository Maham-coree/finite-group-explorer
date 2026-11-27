from fastapi import APIRouter, HTTPException, Query
from math_engine.cyclic_groups import cyclic_data, modular_add, totient

router = APIRouter(prefix="/api/cyclic", tags=["cyclic"])


@router.get("")
def explore(n: int = Query(12, ge=1, le=360)):
    try:
        return cyclic_data(n)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/operation")
def operation(n: int = Query(..., ge=1, le=360), a: int = 0, b: int = 0):
    try:
        return {"n": n, "a": a % n, "b": b % n, "result": modular_add(n, a, b)}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/totient")
def phi(n: int = Query(..., ge=1, le=360)):
    try:
        return {"n": n, "totient": totient(n)}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
