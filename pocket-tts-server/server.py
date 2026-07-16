"""
Resonix Pocket TTS Server
FastAPI wrapper around kyutai/pocket-tts.
Port 8882 | CPU-only | MIT + CC-BY-4.0 (Kyutai Labs)

Endpoints:
  GET  /health
  GET  /v1/voices
  POST /v1/audio/speech         → full WAV (raw bytes)
  POST /v1/audio/speech/stream  → length-prefixed WAV chunks (same wire format as Chatterbox)
"""

import asyncio
import hmac
import io
import logging
import os
import struct
import threading
import time
import wave
from contextlib import asynccontextmanager
from typing import Optional

import numpy as np
import torch
from fastapi import Depends, FastAPI, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)

# ── Security ──────────────────────────────────────────────────────────────────
API_KEY = os.environ.get("MODEL_SERVER_API_KEY", "")
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]


async def verify_api_key(req: Request):
    """FastAPI dependency: validate API key from Authorization header."""
    if not API_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")

    auth_header = req.headers.get("authorization", "")
    scheme, separator, token = auth_header.partition(" ")
    if scheme != "Bearer" or not separator or not hmac.compare_digest(token, API_KEY):
        raise HTTPException(status_code=401, detail="Invalid or missing API key")

# ── Voice mapping: Kokoro prefix → PocketTTS built-in voices ─────────────────
# Voices are cycled deterministically by voice ID so the same Kokoro voice
# always maps to the same PocketTTS voice.
_FEMALE_VOICES = ["alba", "cosette", "fantine", "eponine", "azelma"]
_MALE_VOICES   = ["marius", "javert", "jean"]
ALL_VOICES     = _FEMALE_VOICES + _MALE_VOICES

_PREFIX_GENDER = {
    "af": _FEMALE_VOICES,  # American female
    "am": _MALE_VOICES,    # American male
    "bf": _FEMALE_VOICES,  # British female
    "bm": _MALE_VOICES,    # British male
}

def kokoro_to_pocket(voice_id: str) -> str:
    """Map a Kokoro voice ID (e.g. af_heart) to a PocketTTS built-in voice."""
    prefix = voice_id[:2] if len(voice_id) >= 2 else ""
    pool = _PREFIX_GENDER.get(prefix, _FEMALE_VOICES)
    # deterministic pick: hash of the full voice_id
    return pool[hash(voice_id) % len(pool)]

# ── Global model state ────────────────────────────────────────────────────────
MODEL: Optional[object] = None
VOICE_STATES: dict = {}  # preloaded voice states (precomputed at startup)
MODEL_LOCK = asyncio.Lock()  # one generation at a time (model is not thread-safe)

def _load_model_sync():
    from pocket_tts import TTSModel
    logger.info("Loading Pocket TTS model…")
    t0 = time.perf_counter()
    m = TTSModel.load_model()
    logger.info("Model loaded in %.1fs | sample_rate=%d", time.perf_counter() - t0, m.sample_rate)
    return m

def _preload_voices(model) -> dict:
    logger.info("Preloading %d built-in voices…", len(ALL_VOICES))
    states = {}
    for name in ALL_VOICES:
        try:
            states[name] = model.get_state_for_audio_prompt(name)
            logger.info("  ✓ %s", name)
        except Exception as e:
            logger.warning("  ✗ %s: %s", name, e)
    return states

@asynccontextmanager
async def lifespan(app: FastAPI):
    global MODEL, VOICE_STATES
    MODEL = await asyncio.to_thread(_load_model_sync)
    VOICE_STATES = await asyncio.to_thread(_preload_voices, MODEL)
    logger.info("Pocket TTS ready — %d voices loaded", len(VOICE_STATES))
    yield
    MODEL = None
    VOICE_STATES = {}

app = FastAPI(title="Resonix Pocket TTS", lifespan=lifespan, dependencies=[Depends(verify_api_key)])
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)

# ── Helpers ───────────────────────────────────────────────────────────────────

def _tensor_to_wav_bytes(audio: torch.Tensor, sample_rate: int) -> bytes:
    """Convert a 1-D float tensor to 16-bit mono WAV bytes."""
    pcm = (audio.numpy() * 32767).clip(-32768, 32767).astype(np.int16)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())
    return buf.getvalue()

def _get_voice_state(model, pocket_voice: str) -> dict:
    """Return a fresh copy of the preloaded voice state (generation mutates it)."""
    import copy
    if pocket_voice in VOICE_STATES:
        return copy.deepcopy(VOICE_STATES[pocket_voice])
    # fallback: load on-demand
    return model.get_state_for_audio_prompt(pocket_voice)

def _stream_sync(model, voice_state: dict, text: str):
    """Blocking generator — runs in a thread. Yields length-prefixed WAV chunks."""
    sr = model.sample_rate
    for chunk in model.generate_audio_stream(voice_state, text, copy_state=False):
        wav = _tensor_to_wav_bytes(chunk, sr)
        yield struct.pack("<I", len(wav)) + wav

def _generate_full_sync(model, voice_state: dict, text: str) -> bytes:
    """Blocking — generate full audio and return raw WAV bytes."""
    sr = model.sample_rate
    chunks = []
    for chunk in model.generate_audio_stream(voice_state, text, copy_state=False):
        chunks.append(chunk)
    if not chunks:
        raise RuntimeError("No audio generated")
    audio = torch.cat(chunks)
    return _tensor_to_wav_bytes(audio, sr)

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {
        "status": "ok" if MODEL is not None else "loading",
        "voices_loaded": len(VOICE_STATES),
        "all_voices": ALL_VOICES,
    }

@app.get("/v1/voices")
async def list_voices():
    return {"voices": ALL_VOICES, "voice_map": {k: kokoro_to_pocket(k) for k in [
        "af_heart", "af_bella", "af_nova", "af_sarah", "af_sky",
        "am_michael", "am_echo", "am_liam", "bf_emma", "bm_george",
    ]}}

@app.post("/v1/audio/speech")
async def generate_speech(
    model: str   = Form(default="pocket-tts"),
    input: str   = Form(...),
    voice: str   = Form(default="af_heart"),
    speed: float = Form(default=1.0),
):
    if MODEL is None:
        raise HTTPException(503, "Model not loaded")
    pocket_voice = kokoro_to_pocket(voice) if voice not in ALL_VOICES else voice
    voice_state = _get_voice_state(MODEL, pocket_voice)

    async with MODEL_LOCK:
        wav_bytes = await asyncio.to_thread(_generate_full_sync, MODEL, voice_state, input)

    return StreamingResponse(io.BytesIO(wav_bytes), media_type="audio/wav",
                             headers={"X-Voice": pocket_voice, "X-Sample-Rate": str(MODEL.sample_rate)})

@app.post("/v1/audio/speech/stream")
async def stream_speech(
    model: str   = Form(default="pocket-tts"),
    input: str   = Form(...),
    voice: str   = Form(default="af_heart"),
    speed: float = Form(default=1.0),
):
    if MODEL is None:
        raise HTTPException(503, "Model not loaded")
    pocket_voice = kokoro_to_pocket(voice) if voice not in ALL_VOICES else voice
    voice_state = _get_voice_state(MODEL, pocket_voice)

    m = MODEL
    sr = m.sample_rate

    async def generate():
        async with MODEL_LOCK:
            # Run blocking stream in thread, yield chunks to client as they arrive
            loop = asyncio.get_event_loop()
            queue: asyncio.Queue = asyncio.Queue()

            def producer():
                try:
                    for chunk in m.generate_audio_stream(voice_state, input, copy_state=False):
                        wav = _tensor_to_wav_bytes(chunk, sr)
                        loop.call_soon_threadsafe(queue.put_nowait, wav)
                except Exception as e:
                    loop.call_soon_threadsafe(queue.put_nowait, e)
                finally:
                    loop.call_soon_threadsafe(queue.put_nowait, None)  # sentinel

            threading.Thread(target=producer, daemon=True).start()

            while True:
                item = await queue.get()
                if item is None:
                    break
                if isinstance(item, Exception):
                    raise item
                yield struct.pack("<I", len(item)) + item

    return StreamingResponse(generate(), media_type="application/octet-stream",
                             headers={"X-Sample-Rate": str(sr), "X-Model": "pocket-tts"})


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8882))
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
