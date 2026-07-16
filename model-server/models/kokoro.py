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
