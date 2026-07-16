#!/usr/bin/env bash
# ── Chatterbox TTS Server — GPU Docker launcher (WSL2/Linux) ─────────────────
set -e
cd "$(dirname "$0")"

echo "Building Chatterbox image (first run downloads ~3GB of weights)..."
docker build -t resonix-chatterbox:latest .

echo "Starting Chatterbox on port 8881 with GPU..."
docker run --rm --gpus all \
  -p 8881:8881 \
  --name resonix-chatterbox \
  -v chatterbox-hf-cache:/root/.cache/huggingface \
  resonix-chatterbox:latest
