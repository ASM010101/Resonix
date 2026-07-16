@echo off
REM ── Resonix Model Server (Kokoro) ─────────────────────────────────────────────
REM GPU/CPU | Port 8880 | Kokoro TTS
cd /d "%~dp0"
echo Starting Kokoro Model Server on port 8880...
py -m uvicorn main:app --host 0.0.0.0 --port 8880
pause
