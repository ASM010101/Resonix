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
