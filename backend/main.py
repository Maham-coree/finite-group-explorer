from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import abelian, cayley, cyclic, dihedral, permutations, real_life_problem, tutor

app = FastAPI(
    title="Finite Group Explorer API",
    version="1.0.0",
    description="Mathematically verified APIs for finite groups and real-life permutation applications.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cyclic.router)
app.include_router(abelian.router)
app.include_router(permutations.router)
app.include_router(dihedral.router)
app.include_router(cayley.router)
app.include_router(real_life_problem.router)
app.include_router(tutor.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
