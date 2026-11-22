from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from uvicorn import lifespan

from app.core.config import settings
from app.api.routes.interview import router as interview_router
from app.core.init_db import init_db
from contextlib import asynccontextmanager


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()

    yield

    # Shutdown (if needed later)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(interview_router)


@app.get("/")
async def root():
    return {
        "application": settings.APP_NAME,
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Assessly AI"
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )