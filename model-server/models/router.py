"""
Resonix Model Router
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

        # Try Kokoro (fast CPU model â€” recommended first)
        try:
            from models.kokoro import KokoroModel
            self._kokoro = KokoroModel()
            await self._kokoro.load()
            self.loaded_models.append("kokoro")
            logger.info("âœ“ Kokoro model loaded successfully")
        except Exception as e:
            logger.warning(f"Kokoro unavailable: {e}")
            logger.info("  Install: pip install kokoro>=0.9.2 misaki[en]")
            logger.info("  Or:      pip install kokoro-onnx")

        if not self.loaded_models:
            logger.warning("No models loaded â€” running in mock mode (generates sine wave audio)")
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
