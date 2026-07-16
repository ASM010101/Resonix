"""TTS generation endpoints."""

import base64
import io
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import Optional

from models.router import get_model_router, ModelRouter

logger = logging.getLogger(__name__)
router = APIRouter()


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000, description="Text to synthesize")
    voice_id: str = Field(default="af_heart", description="Voice identifier")
    model_id: str = Field(default="kokoro", description="Model to use")
    speed: float = Field(default=1.0, ge=0.5, le=2.0, description="Speech speed")
    pitch: float = Field(default=0.0, ge=-10.0, le=10.0, description="Pitch adjustment")
    emotion: str = Field(default="neutral", description="Emotional tone")
    language: str = Field(default="en", description="Language code")


class TTSResponse(BaseModel):
    audio_base64: Optional[str] = None
    audio_url: Optional[str] = None
    duration_seconds: float
    char_count: int
    model_used: str
    format: str = "wav"


@router.post("/generate", response_model=TTSResponse, summary="Generate speech from text")
async def generate_speech(
    request: TTSRequest,
    mr: ModelRouter = Depends(get_model_router),
) -> TTSResponse:
    """Generate speech audio from text. Returns base64-encoded WAV audio."""
    try:
        result = await mr.generate(
            text=request.text,
            voice_id=request.voice_id,
            model_id=request.model_id,
            speed=request.speed,
            pitch=request.pitch,
            emotion=request.emotion,
        )
        return TTSResponse(**result)
    except Exception as e:
        logger.error(f"Generation failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


class OpenAISpeechRequest(BaseModel):
    model: str = "kokoro"
    input: str = Field(..., min_length=1, max_length=5000)
    voice: str = "af_heart"
    response_format: str = "wav"
    speed: float = Field(default=1.0, ge=0.5, le=2.0)


@router.post("/v1/audio/speech", summary="OpenAI-compatible speech endpoint")
async def openai_speech(
    request: OpenAISpeechRequest,
    mr: ModelRouter = Depends(get_model_router),
):
    """OpenAI-compatible TTS endpoint. Returns raw WAV bytes."""
    try:
        result = await mr.generate(
            text=request.input,
            voice_id=request.voice,
            model_id=request.model,
            speed=request.speed,
        )
        audio_bytes = base64.b64decode(result["audio_base64"])
        return StreamingResponse(
            io.BytesIO(audio_bytes),
            media_type="audio/wav",
            headers={"X-Duration": str(result["duration_seconds"])},
        )
    except Exception as e:
        logger.error(f"OpenAI speech failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate/stream", summary="Stream speech audio")
async def stream_speech(
    request: TTSRequest,
    mr: ModelRouter = Depends(get_model_router),
):
    """Generate speech and stream the audio bytes."""
    try:
        result = await mr.generate(
            text=request.text,
            voice_id=request.voice_id,
            model_id=request.model_id,
            speed=request.speed,
            pitch=request.pitch,
            emotion=request.emotion,
        )
        audio_bytes = base64.b64decode(result["audio_base64"])
        stream = io.BytesIO(audio_bytes)

        def generate_chunks():
            while chunk := stream.read(8192):
                yield chunk

        return StreamingResponse(
            generate_chunks(),
            media_type="audio/wav",
            headers={
                "X-Duration": str(result["duration_seconds"]),
                "X-Model": result["model_used"],
            },
        )
    except Exception as e:
        logger.error(f"Stream failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
