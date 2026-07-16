@echo off
REM ── Resonix Pocket TTS Server ─────────────────────────────────────────────
REM CPU-only | Port 8882 | kyutai/pocket-tts (MIT + CC-BY-4.0)
cd /d "%~dp0"
echo Starting Pocket TTS on port 8882 (CPU)...
py -m uvicorn server:app --host 0.0.0.0 --port 8882
pause
