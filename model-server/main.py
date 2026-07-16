"""
Resonix Model Server
FastAPI-based inference server for voice generation.
"""

import hmac
import logging
import os
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from routes.tts import router as tts_router
from routes.voices import router as voices_router
from models.router import get_model_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)

API_KEY = os.environ.get("MODEL_SERVER_API_KEY", "")
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
]


async def verify_api_key(request: Request):
    """Validate the model-server Bearer token, failing closed if unconfigured."""
    if not API_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")

    authorization = request.headers.get("authorization", "")
    scheme, separator, token = authorization.partition(" ")
    if scheme != "Bearer" or not separator or not hmac.compare_digest(token, API_KEY):
        raise HTTPException(status_code=401, detail="Invalid or missing API key")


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
    dependencies=[Depends(verify_api_key)],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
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
    port = int(os.environ.get("PORT", 8880))
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
