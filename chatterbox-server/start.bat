@echo off
REM ── Chatterbox TTS Server — One-Click Start ──────────────────────────────────
REM Uses the pre-configured Python 3.13 venv (model already downloaded).
REM Port 8881 | CUDA GPU | Voice Cloning enabled

cd /d "%~dp0"
echo Starting Chatterbox TTS on port 8881 (GPU)...
venv\Scripts\python.exe server.py
pause
