from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import create_tables, close_engine
from app.core.redis_client import get_redis, close_redis
from app.api.routes import transactions


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await create_tables()          # no-op in production (use alembic)
    await get_redis()              # warm up Redis connection
    yield
    # Shutdown
    await close_redis()
    await close_engine()


app = FastAPI(
    title="Transaction Service",
    description="Banking Transaction Microservice — FastAPI + PostgreSQL + Redis",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transactions.router, prefix="/api/transactions", tags=["Transactions"])


@app.get("/health")
async def health_check():
    db_status    = "ok"
    cache_status = "ok"

    try:
        from app.core.database import engine
        async with engine.connect():
            pass
    except Exception:
        db_status = "error"

    try:
        r = await get_redis()
        await r.ping()
    except Exception:
        cache_status = "error"

    ok = db_status == "ok" and cache_status == "ok"
    return {
        "status":    "ok" if ok else "degraded",
        "service":   "transaction-service",
        "db":        db_status,
        "cache":     cache_status,
    }
