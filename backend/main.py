import logging
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from database import Base, engine
import models  # noqa: F401 - register SQLAlchemy models before create_all
from routers import auth, chat, tasks, users

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables checked/created successfully.")
    except Exception as exc:
        logger.warning(
            "Could not connect to PostgreSQL on startup (%s). "
            "Check DATABASE_URL in backend/.env and run `python seed.py`.",
            exc,
        )
    yield


app = FastAPI(
    title="Simple Task Management API",
    description="Backend REST API for Simple Task Management App (FastAPI + PostgreSQL + JWT + Gemini AI).",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tasks.router)
app.include_router(chat.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
