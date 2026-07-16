"""
Resonix Voice Clone Engine — internal API server
Runs on port 8881.
"""

import asyncio
import hmac
import io
import os
import json
import re
import shutil
import struct
import time
import logging
import tempfile
from pathlib import Path
from typing import Optional

import torch
import soundfile as sf
from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger(__name__)

# ── Config ────────────────────────────────────────────────────────────────────
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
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


log.info(f"Voice clone engine starting on device: {DEVICE}")

# ── Voice profiles storage dir ────────────────────────────────────────────────
VOICES_DIR = Path(os.environ.get("VOICES_DIR", Path(__file__).parent / "voice_profiles"))
VOICES_DIR.mkdir(exist_ok=True)

# ── Model lock (serialize GPU access) ─────────────────────────────────────────
MODEL_LOCK = asyncio.Lock()

# ── Load model ────────────────────────────────────────────────────────────────
try:
    from chatterbox.tts_turbo import ChatterboxTurboTTS, Conditionals
    from huggingface_hub import snapshot_download

    log.info("Downloading / verifying turbo model from HuggingFace…")
    _local_path = snapshot_download(
        repo_id="ResembleAI/chatterbox-turbo",
        token=None,
        allow_patterns=["*.safetensors", "*.json", "*.txt", "*.pt", "*.model"],
    )
    MODEL: Optional[ChatterboxTurboTTS] = ChatterboxTurboTTS.from_local(_local_path, device=DEVICE)

    # ── Fix 1: norm_loudness float64 upcast ──────────────────────────────────
    # wav * Python-float upcasts float32 numpy array to float64 → breaks model.
    import types
    import numpy as _np
    _orig_norm = MODEL.__class__.norm_loudness
    def _norm_loudness_f32(self, wav, sr, target_lufs=-27):
        result = _orig_norm(self, wav, sr, target_lufs)
        return result.astype(_np.float32) if hasattr(result, "astype") else result
    MODEL.norm_loudness = types.MethodType(_norm_loudness_f32, MODEL)
    log.info("float32 patch applied to norm_loudness")

    log.info("Voice clone engine (turbo) loaded successfully")

except Exception as e:
    log.error(f"Failed to load voice clone engine: {e}")
    MODEL = None
    Conditionals = None

# ── FastAPI app ────────────────────────────────────────────────────────────────
app = FastAPI(title="Resonix Voice Clone API", version="3.0.0", dependencies=[Depends(verify_api_key)])

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# ── Pydantic models ────────────────────────────────────────────────────────────
class SpeechRequest(BaseModel):
    model: str = "resonix-clone"
    input: str
    voice: str = "default"
    response_format: str = "wav"
    speed: float = 1.0


# ── Helpers ───────────────────────────────────────────────────────────────────
def _wav_to_bytes(wav: torch.Tensor, sr: int) -> bytes:
    audio_np = wav.squeeze().cpu().numpy()
    buf = io.BytesIO()
    sf.write(buf, audio_np, sr, format="WAV", subtype="PCM_16")
    buf.seek(0)
    return buf.read()


def _check_model() -> ChatterboxTurboTTS:
    if MODEL is None:
        raise HTTPException(status_code=503, detail="Voice clone engine not loaded")
    return MODEL


def _profile_dir(profile_id: str) -> Path:
    return VOICES_DIR / profile_id


def _profile_meta(profile_id: str) -> dict:
    meta_path = _profile_dir(profile_id) / "meta.json"
    if not meta_path.exists():
        raise HTTPException(status_code=404, detail=f"Voice profile '{profile_id}' not found")
    return json.loads(meta_path.read_text())


def _conds_path(profile_id: str) -> Path:
    return _profile_dir(profile_id) / "conds.pt"


def _cast_conds_f32(conds) -> object:
    """Cast all tensors in Conditionals to float32."""
    conds.t3 = conds.t3.to(device=DEVICE, dtype=torch.float32)
    for k in list(conds.gen.keys()):
        if torch.is_tensor(conds.gen[k]):
            conds.gen[k] = conds.gen[k].to(device=DEVICE, dtype=torch.float32)
    return conds


def _load_conds(profile_id: str) -> Optional[object]:
    """Load pre-computed Conditionals from disk, cast to float32."""
    if Conditionals is None:
        return None
    pt = _conds_path(profile_id)
    if not pt.exists():
        return None
    try:
        conds = Conditionals.load(pt, map_location=DEVICE)
        return _cast_conds_f32(conds)
    except Exception as e:
        log.warning(f"Could not load conds.pt for profile {profile_id}: {e}")
        return None


def _split_sentences(text: str) -> list[str]:
    """
    Split text into sentences for streaming.
    Keeps emotion tags attached to their sentence.
    Merges short fragments to keep chunks ≥ 30 chars.
    """
    parts = re.split(r'(?<=[.!?])\s+(?=[A-Z\[\"\'])', text.strip())
    result, buf = [], ""
    for p in parts:
        p = p.strip()
        if not p:
            continue
        buf = (buf + " " + p).strip() if buf else p
        if len(buf) >= 30:
            result.append(buf)
            buf = ""
    if buf:
        result.append(buf)
    return result if result else [text.strip()]


def _generate_sentence(model, sentence: str, conds) -> bytes:
    """Blocking call: run model inference for one sentence, return WAV bytes."""
    model.conds = conds
    wav = model.generate(text=sentence)
    return _wav_to_bytes(wav, model.sr)


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "device": DEVICE, "loaded": MODEL is not None}


@app.post("/v1/voice-profiles")
async def save_voice_profile(
    profile_id: str  = Form(...),
    name: str        = Form(...),
    reference_audio: UploadFile = File(...),
):
    """Save a voice profile and pre-compute the embedding (one-time cost)."""
    model = _check_model()

    profile_path = _profile_dir(profile_id)
    profile_path.mkdir(parents=True, exist_ok=True)

    suffix = Path(reference_audio.filename or "ref.wav").suffix or ".wav"
    audio_path = profile_path / f"reference{suffix}"
    ref_bytes = await reference_audio.read()
    audio_path.write_bytes(ref_bytes)

    meta = {"profile_id": profile_id, "name": name, "audio_path": str(audio_path)}
    (profile_path / "meta.json").write_text(json.dumps(meta))

    # Pre-compute conditionals embedding — one-time cost, saves on every generate
    try:
        t0 = time.perf_counter()
        async with MODEL_LOCK:
            await asyncio.to_thread(model.prepare_conditionals, str(audio_path))
        _cast_conds_f32(model.conds)
        model.conds.save(_conds_path(profile_id))
        elapsed = time.perf_counter() - t0
        log.info(f"Pre-computed voice embedding for '{name}' in {elapsed:.2f}s")
    except Exception as e:
        log.error(f"Failed to compute voice embedding: {e}")
        raise HTTPException(status_code=400, detail=f"Failed to process voice audio: {e}")

    # Verify embedding was actually saved
    if not _conds_path(profile_id).exists():
        raise HTTPException(status_code=500, detail="Embedding file was not created — audio may be invalid")

    log.info(f"Saved voice profile '{name}' (id={profile_id})")
    return {"profile_id": profile_id, "name": name, "audio_path": str(audio_path), "embedding_created": True}


@app.delete("/v1/voice-profiles/{profile_id}")
async def delete_voice_profile(profile_id: str):
    profile_path = _profile_dir(profile_id)
    if profile_path.exists():
        shutil.rmtree(profile_path)
    return {"deleted": profile_id}


@app.post("/v1/audio/clone")
async def clone_voice(
    text: str              = Form(...),
    profile_id: str        = Form(None),
    reference_audio: UploadFile = File(None),
):
    """Full-response clone (waits for complete audio before returning)."""
    model = _check_model()
    if not text.strip():
        raise HTTPException(status_code=422, detail="text cannot be empty")

    t0 = time.perf_counter()

    if profile_id:
        conds = _load_conds(profile_id)
        if conds is None:
            raise HTTPException(status_code=404, detail="Profile embedding not found — re-save the profile")
        try:
            async with MODEL_LOCK:
                wav_bytes = await asyncio.to_thread(_generate_sentence, model, text, conds)
        except Exception as e:
            log.error(f"Clone error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    elif reference_audio:
        ref_bytes = await reference_audio.read()
        suffix = Path(reference_audio.filename or "ref.wav").suffix or ".wav"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(ref_bytes)
            tmp_path = tmp.name
        try:
            def _one_shot():
                wav = model.generate(text=text, audio_prompt_path=tmp_path)
                return _wav_to_bytes(wav, model.sr)
            async with MODEL_LOCK:
                wav_bytes = await asyncio.to_thread(_one_shot)
        except Exception as e:
            log.error(f"One-shot clone error: {e}")
            raise HTTPException(status_code=500, detail=str(e))
        finally:
            os.unlink(tmp_path)
    else:
        raise HTTPException(status_code=422, detail="Provide profile_id or reference_audio")

    elapsed = time.perf_counter() - t0
    log.info(f"Clone ({profile_id or 'one-shot'}): {len(text)} chars in {elapsed:.2f}s")
    return StreamingResponse(
        io.BytesIO(wav_bytes),
        media_type="audio/wav",
        headers={"X-Generation-Time": f"{elapsed:.3f}", "X-Device": DEVICE},
    )


@app.post("/v1/audio/clone/stream")
async def clone_voice_stream(
    text: str        = Form(...),
    profile_id: str  = Form(...),
):
    """
    Sentence-streaming clone.
    Splits text into sentences, generates each, yields length-prefixed WAV chunks.
    Client starts playing the first sentence while the rest are still generating.
    Cached voice embeddings (conds.pt) are reused — no re-encoding of reference audio.

    Wire format: for each sentence chunk →
      [4 bytes little-endian: payload length][payload: WAV bytes]
    """
    model = _check_model()
    if not text.strip():
        raise HTTPException(status_code=422, detail="text cannot be empty")

    conds = _load_conds(profile_id)
    if conds is None:
        raise HTTPException(status_code=404, detail="Profile embedding not found — re-save the profile")

    sentences = _split_sentences(text.strip())
    log.info(f"Streaming {len(sentences)} sentence(s) for profile={profile_id}")

    async def generate_stream():
        t_start = time.perf_counter()
        for i, sentence in enumerate(sentences):
            if not sentence.strip():
                continue
            t0 = time.perf_counter()
            async with MODEL_LOCK:
                wav_bytes = await asyncio.to_thread(_generate_sentence, model, sentence, conds)
            elapsed = time.perf_counter() - t0
            log.info(f"  Sentence {i+1}/{len(sentences)}: {len(sentence)} chars in {elapsed:.2f}s")
            yield struct.pack("<I", len(wav_bytes)) + wav_bytes
        log.info(f"Stream complete in {time.perf_counter()-t_start:.2f}s total")

    return StreamingResponse(
        generate_stream(),
        media_type="application/octet-stream",
        headers={
            "X-Sample-Rate": str(model.sr),
            "X-Sentence-Count": str(len(sentences)),
        },
    )


@app.post("/v1/audio/speech")
async def synthesize_speech(req: SpeechRequest):
    """Standard TTS (no cloning)."""
    model = _check_model()
    if not req.input.strip():
        raise HTTPException(status_code=422, detail="input text cannot be empty")

    def _do():
        wav = model.generate(text=req.input)
        return _wav_to_bytes(wav, model.sr)

    t0 = time.perf_counter()
    try:
        async with MODEL_LOCK:
            wav_bytes = await asyncio.to_thread(_do)
    except Exception as e:
        log.error(f"Speech error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

    elapsed = time.perf_counter() - t0
    log.info(f"Speech: {len(req.input)} chars in {elapsed:.2f}s")
    return StreamingResponse(
        io.BytesIO(wav_bytes),
        media_type="audio/wav",
        headers={"X-Generation-Time": f"{elapsed:.3f}", "X-Device": DEVICE},
    )


# ── Entrypoint ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8881))
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
