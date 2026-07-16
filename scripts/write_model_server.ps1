$base = "C:\Users\amash\OneDrive\Desktop\Voxentra AI"

# requirements.txt
$req = @'
fastapi>=0.115.0
uvicorn[standard]>=0.32.0
pydantic>=2.9.0
python-multipart>=0.0.12
httpx>=0.27.0
numpy>=1.26.0
soundfile>=0.12.1

# TTS Models (install as needed):
# CPU-optimized (recommended to start):
# kokoro-onnx>=0.4.0
# pip install kokoro>=0.9.2 misaki[en]

# GPU models (for later):
# TTS>=0.22.0         # For XTTS-v2
# bark>=1.0.0         # For Bark
'@
Set-Content -Path "$base\model-server\requirements.txt" -Value $req -Encoding UTF8
Write-Host "requirements done"

# main.py
$main = @'
"""
Voxentra Model Server
FastAPI-based inference server for voice generation.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.tts import router as tts_router
from routes.voices import router as voices_router
from models.router import ModelRouter

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)

model_router = ModelRouter()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Voxentra Model Server...")
    await model_router.initialize()
    yield
    logger.info("Shutting down model server...")
    await model_router.cleanup()


app = FastAPI(
    title="Voxentra Model Server",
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
'@
Set-Content -Path "$base\model-server\main.py" -Value $main -Encoding UTF8
Write-Host "main.py done"

# models/__init__.py
Set-Content -Path "$base\model-server\models\__init__.py" -Value "" -Encoding UTF8

# routes/__init__.py
Set-Content -Path "$base\model-server\routes\__init__.py" -Value "" -Encoding UTF8

# models/router.py
$router = @'
"""
Voxentra Model Router
Intelligently routes requests to the best available model.
Add new models by implementing the base interface and registering here.
"""

import asyncio
import logging
import io
import wave
import struct
import math
import base64
from typing import Optional, Any

logger = logging.getLogger(__name__)


class ModelRouter:
    """Routes TTS requests to the best available model."""

    def __init__(self):
        self.loaded_models: list[str] = []
        self._kokoro: Optional[Any] = None

    async def initialize(self):
        """Load all available models on startup."""
        logger.info("Initializing model router...")

        # Try Kokoro (fast CPU model — recommended first)
        try:
            from models.kokoro import KokoroModel
            self._kokoro = KokoroModel()
            await self._kokoro.load()
            self.loaded_models.append("kokoro")
            logger.info("✓ Kokoro model loaded successfully")
        except Exception as e:
            logger.warning(f"Kokoro unavailable: {e}")
            logger.info("  Install: pip install kokoro>=0.9.2 misaki[en]")
            logger.info("  Or:      pip install kokoro-onnx")

        if not self.loaded_models:
            logger.warning("No models loaded — running in mock mode (generates sine wave audio)")
            logger.info("  This is expected during initial setup. Install a TTS model to get real voice output.")

    async def cleanup(self):
        """Release model resources."""
        self._kokoro = None
        logger.info("Model resources released")

    def select_model(self, requested: str) -> str:
        """Select the best available model, falling back gracefully."""
        if requested in self.loaded_models:
            return requested
        if "kokoro" in self.loaded_models:
            return "kokoro"
        return "mock"

    async def generate(
        self,
        text: str,
        voice_id: str = "af_heart",
        model_id: str = "kokoro",
        speed: float = 1.0,
        pitch: float = 0.0,
        emotion: str = "neutral",
        **_,
    ) -> dict:
        """Generate speech, routing to the best available model."""
        selected = self.select_model(model_id)
        logger.info(f"Generating: model={selected}, voice={voice_id}, chars={len(text)}")

        if selected == "kokoro" and self._kokoro:
            return await self._kokoro.generate(text, voice_id, speed, pitch, emotion)

        # Mock generation (development fallback)
        return await self._mock_generate(text)

    async def _mock_generate(self, text: str) -> dict:
        """Generate a placeholder sine-wave audio for development."""
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._mock_generate_sync, text)

    def _mock_generate_sync(self, text: str) -> dict:
        sample_rate = 22050
        duration = max(0.5, min(len(text) * 0.06, 15.0))
        num_samples = int(sample_rate * duration)

        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(sample_rate)
            for i in range(num_samples):
                t = i / sample_rate
                fade = min(t * 4, 1.0, (duration - t) * 4)
                sample = int(0.25 * fade * math.sin(2 * math.pi * 220 * t) * 32767)
                wav.writeframes(struct.pack("<h", sample))

        audio_b64 = base64.b64encode(buffer.getvalue()).decode()
        return {
            "audio_base64": audio_b64,
            "duration_seconds": duration,
            "char_count": len(text),
            "model_used": "mock",
            "format": "wav",
        }


# Singleton instance
_instance: Optional[ModelRouter] = None


def get_model_router() -> ModelRouter:
    global _instance
    if _instance is None:
        _instance = ModelRouter()
    return _instance
'@
Set-Content -Path "$base\model-server\models\router.py" -Value $router -Encoding UTF8
Write-Host "router.py done"

# models/kokoro.py
$kokoro = @'
"""
Kokoro TTS Model Wrapper
Supports both kokoro-onnx (fastest) and the kokoro Python package.

Installation options:
  Option A (ONNX, fastest CPU):
    pip install kokoro-onnx
    Download model files from: https://github.com/thewh1teagle/kokoro-onnx/releases

  Option B (Python package):
    pip install kokoro>=0.9.2 misaki[en]

Available voices (Kokoro):
  af_heart, af_nova, af_luna, af_river, af_ember  (American English, female)
  am_atlas, am_echo, am_sage                       (American English, male)
  bf_alice                                          (British English, female)
  bm_daniel                                         (British English, male)
"""

import asyncio
import io
import base64
import logging
from typing import Optional, Any

logger = logging.getLogger(__name__)


class KokoroModel:

    def __init__(self):
        self._pipeline: Optional[Any] = None
        self._backend: str = ""
        self._available_voices: list[str] = [
            "af_heart", "af_nova", "af_luna", "af_river", "af_ember",
            "am_atlas", "am_echo", "am_sage",
            "bf_alice", "bm_daniel",
        ]

    async def load(self):
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, self._load_sync)

    def _load_sync(self):
        # Try kokoro-onnx first (no GPU needed, fastest)
        try:
            from kokoro_onnx import Kokoro
            self._pipeline = Kokoro("kokoro-v0_19.onnx", "voices-v1.0.bin")
            self._backend = "onnx"
            logger.info(f"Kokoro ONNX backend loaded ({len(self._available_voices)} voices)")
            return
        except ImportError:
            pass
        except Exception as e:
            logger.warning(f"Kokoro ONNX init failed: {e}")

        # Try Python kokoro package
        try:
            from kokoro import KPipeline
            self._pipeline = KPipeline(lang_code="a")
            self._backend = "python"
            logger.info(f"Kokoro Python backend loaded")
            return
        except ImportError:
            pass

        raise ImportError(
            "Kokoro not installed. Install with:\n"
            "  pip install kokoro>=0.9.2 misaki[en]\n"
            "  or: pip install kokoro-onnx"
        )

    async def generate(
        self,
        text: str,
        voice_id: str = "af_heart",
        speed: float = 1.0,
        pitch: float = 0.0,
        emotion: str = "neutral",
    ) -> dict:
        if not self._pipeline:
            raise RuntimeError("Model not loaded")
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._generate_sync, text, voice_id, speed)

    def _generate_sync(self, text: str, voice_id: str, speed: float) -> dict:
        import numpy as np
        import soundfile as sf

        try:
            if self._backend == "onnx":
                samples, sr = self._pipeline.create(text, voice=voice_id, speed=speed, lang="en-us")
            else:
                # Python kokoro package
                sr = 24000
                chunks = []
                for _, _, audio in self._pipeline(text, voice=voice_id, speed=speed):
                    if audio is not None:
                        chunks.append(audio)
                samples = np.concatenate(chunks) if chunks else np.zeros(sr, dtype=np.float32)
        except Exception as e:
            logger.error(f"Kokoro generation error: {e}")
            raise

        buf = io.BytesIO()
        sf.write(buf, samples, sr, format="WAV")
        audio_b64 = base64.b64encode(buf.getvalue()).decode()
        duration = len(samples) / sr

        return {
            "audio_base64": audio_b64,
            "duration_seconds": duration,
            "char_count": len(text),
            "model_used": "kokoro",
            "format": "wav",
            "sample_rate": sr,
        }

    @property
    def voices(self) -> list[str]:
        return self._available_voices
'@
Set-Content -Path "$base\model-server\models\kokoro.py" -Value $kokoro -Encoding UTF8
Write-Host "kokoro.py done"

# routes/tts.py
$tts = @'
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
'@
Set-Content -Path "$base\model-server\routes\tts.py" -Value $tts -Encoding UTF8
Write-Host "routes/tts.py done"

# routes/voices.py
$voicesRoute = @'
"""Voice listing endpoint."""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class VoiceInfo(BaseModel):
    id: str
    name: str
    language: str
    gender: str
    model_id: str
    preview_url: Optional[str] = None
    tags: list[str] = []


VOICES: list[VoiceInfo] = [
    VoiceInfo(id="af_heart", name="Aria", language="en", gender="female", model_id="kokoro", tags=["warm", "professional"]),
    VoiceInfo(id="af_nova", name="Nova", language="en", gender="female", model_id="kokoro", tags=["bright", "energetic"]),
    VoiceInfo(id="am_atlas", name="Atlas", language="en", gender="male", model_id="kokoro", tags=["deep", "authoritative"]),
    VoiceInfo(id="af_luna", name="Luna", language="en", gender="female", model_id="kokoro", tags=["calm", "soothing"]),
    VoiceInfo(id="am_echo", name="Echo", language="en", gender="male", model_id="kokoro", tags=["clear", "neutral"]),
    VoiceInfo(id="af_river", name="River", language="en", gender="neutral", model_id="kokoro", tags=["gentle", "natural"]),
    VoiceInfo(id="am_sage", name="Sage", language="en", gender="male", model_id="kokoro", tags=["wise", "measured"]),
    VoiceInfo(id="af_ember", name="Ember", language="en", gender="female", model_id="kokoro", tags=["passionate", "dramatic"]),
    VoiceInfo(id="bf_alice", name="Alice", language="en-GB", gender="female", model_id="kokoro", tags=["british", "refined"]),
    VoiceInfo(id="bm_daniel", name="Daniel", language="en-GB", gender="male", model_id="kokoro", tags=["british", "formal"]),
]


@router.get("/voices", response_model=list[VoiceInfo], summary="List available voices")
async def list_voices() -> list[VoiceInfo]:
    """Returns all available voices across all loaded models."""
    return VOICES
'@
Set-Content -Path "$base\model-server\routes\voices.py" -Value $voicesRoute -Encoding UTF8
Write-Host "routes/voices.py done"

# README for model server
$readme = @'
# Voxentra Model Server

FastAPI-based voice inference server for the Voxentra platform.

## Quick Start

```bash
cd model-server

# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install base dependencies
pip install -r requirements.txt

# Install Kokoro TTS (CPU-optimized, recommended)
pip install kokoro>=0.9.2 misaki[en]

# Run the server
python main.py
```

Server starts at http://localhost:8000
API docs at http://localhost:8000/docs

## Without a TTS Model

The server runs in mock mode by default — it generates a sine wave tone
so you can test the full platform flow without installing any TTS model.

## Adding Kokoro ONNX (fastest option)

```bash
pip install kokoro-onnx
# Download model files from: https://github.com/thewh1teagle/kokoro-onnx/releases
# Place kokoro-v0_19.onnx and voices-v1.0.bin in the model-server/ directory
```

## Adding More Models

1. Create a new file in `models/` (e.g., `models/xtts.py`)
2. Implement a class with `async load()` and `async generate()` methods
3. Register it in `models/router.py` → `ModelRouter.initialize()`
'@
Set-Content -Path "$base\model-server\README.md" -Value $readme -Encoding UTF8
Write-Host "README done"

Write-Host "All model server files done!"
