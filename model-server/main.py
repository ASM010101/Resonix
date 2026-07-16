"""
Resonix Model Server
FastAPI-based inference server for voice generation.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.tts import router as tts_router
from routes.voices import router as voices_router
from models.router import get_model_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)

model_router = get_model_router()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Resonix Model Server...")
    await model_router.initialize()
    yield
    logger.info("Shutting down model server...")
    await model_router.cleanup()


app = FastAPI(
    title="Resonix Model Server",
    description="High-performance voice AI inference server",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tts_router, tags=["TTS"])
app.include_router(voices_router, tags=["Voices"])


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {
        "status": "ok",
        "models_loaded": model_router.loaded_models,
        "version": "1.0.0",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True, log_level="info")
