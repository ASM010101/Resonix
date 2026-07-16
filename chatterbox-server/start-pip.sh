#!/usr/bin/env bash
# ── Chatterbox TTS Server — Direct pip install (WSL2, no Docker) ─────────────
# Faster cold start; uses system Python/conda env.
set -e
cd "$(dirname "$0")"

# Create venv if it doesn't exist
if [ ! -d "venv" ]; then
  echo "Creating virtualenv..."
  python3 -m venv venv
fi

source venv/bin/activate

echo "Installing dependencies..."
pip install --upgrade pip
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu124
pip install chatterbox-tts fastapi "uvicorn[standard]" python-multipart

echo "Starting Chatterbox server on port 8881..."
python server.py
