import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .db import init_db
from .routers import audit, auth, compare_ask, contracts, obligations
from .services.llm import get_llm_status

app = FastAPI(
    title="ContractLens API",
    description="Business Contract Review & Obligation Tracking Agent",
    version="0.1.0",
)

cors_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health():
    return {"status": "ok", "llm": get_llm_status()}


app.include_router(auth.router)
app.include_router(audit.router)
app.include_router(contracts.router)
app.include_router(obligations.router)
app.include_router(compare_ask.router)
