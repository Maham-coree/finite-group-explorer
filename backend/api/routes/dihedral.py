from fastapi import APIRouter, HTTPException, Query
from math_engine.dihedral_groups import dihedral_data, operate, vertex_action

router = APIRouter(prefix="/api/dihedral", tags=["dihedral"])


@router.get("")
def explore(n: int = Query(6, ge=3, le=24)):
    try:
        return dihedral_data(n)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/operation")
def operation(n: int = Query(..., ge=3, le=24), left: str = "r1", right: str = "r1"):
    try:
        result = operate(n, left, right)
        return {"n": n, "left": left, "right": right, "result": result}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@router.get("/vertex-action")
def polygon_vertex_action(
    n: int = Query(..., ge=3, le=24),
    element: str = Query(...),
):
    try:
        return {
            "n": n,
            "element": element,
            "vertex_images": vertex_action(n, element),
        }
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
