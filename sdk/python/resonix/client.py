"""Resonix AI Python client."""

from __future__ import annotations

import base64
import json
from dataclasses import dataclass
from pathlib import Path
from typing import Iterator, Optional
from urllib.request import Request, urlopen
from urllib.error import HTTPError


@dataclass
class AudioResponse:
    """Returned by speech generation methods."""
    audio: bytes
    duration_seconds: float
    characters_used: int
    model: str
    format: str

    def save(self, path: str | Path) -> Path:
        """Save audio to a file."""
        p = Path(path)
        p.write_bytes(self.audio)
        return p


class ResonixError(Exception):
    """Raised when the API returns an error."""
    def __init__(self, message: str, status: int = 0, error_type: str = ""):
        super().__init__(message)
        self.status = status
        self.error_type = error_type


class ResonixClient:
    """
    Resonix AI Python SDK.

    Usage:
        from resonix import ResonixClient

        client = ResonixClient(api_key="vx_...")
        audio = client.generate("Hello world!", voice="af_heart")
        audio.save("output.wav")
    """

    def __init__(
        self,
        api_key: str,
        base_url: str = "https://api.resonix.ai",
        timeout: int = 120,
    ):
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _request(self, method: str, path: str, body: Optional[dict] = None) -> dict:
        url = f"{self.base_url}{path}"
        data = json.dumps(body).encode() if body else None
        req = Request(url, data=data, method=method)
        req.add_header("Authorization", f"Bearer {self.api_key}")
        req.add_header("Content-Type", "application/json")
        req.add_header("User-Agent", "resonix-python/0.1.0")

        try:
            with urlopen(req, timeout=self.timeout) as resp:
                return json.loads(resp.read())
        except HTTPError as e:
            body_text = e.read().decode()
            try:
                err = json.loads(body_text)
                error_info = err.get("error", {})
                msg = error_info.get("message", body_text) if isinstance(error_info, dict) else str(error_info)
                raise ResonixError(msg, status=e.code, error_type=error_info.get("type", "")) from e
            except (json.JSONDecodeError, AttributeError):
                raise ResonixError(body_text, status=e.code) from e

    def generate(
        self,
        text: str,
        voice: str = "af_heart",
        speed: float = 1.0,
        volume: float = 1.0,
        format: str = "wav",
    ) -> AudioResponse:
        """
        Generate speech from text.

        Args:
            text: The text to convert to speech (max 5000 chars).
            voice: Voice ID (e.g. "af_heart", "am_michael", "bf_emma").
            speed: Speed multiplier (0.25 to 4.0).
            volume: Volume multiplier (0.1 to 3.0).
            format: Output format — "wav", "mp3", "opus", or "flac".

        Returns:
            AudioResponse with audio bytes, duration, and metadata.
        """
        data = self._request("POST", "/api/v1/speech", {
            "text": text,
            "voiceId": voice,
            "speed": speed,
            "volume": volume,
            "responseFormat": format,
        })

        audio_b64 = data.get("audio", "")
        audio_bytes = base64.b64decode(audio_b64) if audio_b64 else b""

        return AudioResponse(
            audio=audio_bytes,
            duration_seconds=data.get("duration_seconds", 0),
            characters_used=data.get("characters_used", len(text)),
            model=data.get("model", "unknown"),
            format=format,
        )

    @property
    def voices(self) -> list[str]:
        """List available voice IDs."""
        return [
            # American English — Female
            "af_heart", "af_bella", "af_nova", "af_sarah", "af_aoede",
            "af_jadzia", "af_jessica", "af_kore", "af_nicole", "af_river", "af_sky",
            # American English — Male
            "am_michael", "am_echo", "am_liam", "am_adam", "am_eric",
            "am_fenrir", "am_onyx", "am_puck",
            # British English
            "bf_emma", "bf_alice", "bf_lily",
            "bm_george", "bm_daniel", "bm_fable", "bm_lewis",
            # Spanish
            "ef_dora", "em_alex",
            # French
            "ff_siwis",
            # Hindi
            "hf_alpha", "hf_beta", "hm_omega", "hm_psi",
            # Italian
            "if_sara", "im_nicola",
            # Japanese
            "jf_alpha", "jf_gongitsune", "jf_nezumi", "jf_tebukuro", "jm_kumo",
            # Portuguese
            "pf_dora", "pm_alex",
            # Chinese
            "zf_xiaobei", "zf_xiaoni", "zf_xiaoxiao", "zf_xiaoyi",
            "zm_yunjian", "zm_yunxi", "zm_yunxia", "zm_yunyang",
        ]
