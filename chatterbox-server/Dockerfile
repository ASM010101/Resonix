# ── Chatterbox TTS Server — GPU Docker image ──────────────────────────────────
# Base: PyTorch 2.4 + CUDA 12.4 (matches Kokoro stack)
FROM pytorch/pytorch:2.4.0-cuda12.4-cudnn9-runtime

WORKDIR /app

# System deps for audio I/O
RUN apt-get update && apt-get install -y --no-install-recommends \
    libsndfile1 ffmpeg git \
    && rm -rf /var/lib/apt/lists/*

# Python deps (torch/torchaudio already in base image — don't reinstall)
COPY requirements.txt .
RUN pip install --no-cache-dir fastapi uvicorn[standard] python-multipart \
    && pip install --no-cache-dir chatterbox-tts

# Pre-download model weights at build time into the image layer cache
# (avoids cold-start download on first request)
RUN python -c "from chatterbox.tts import ChatterboxTTS; ChatterboxTTS.from_pretrained(device='cpu'); print('Model cached')"

COPY server.py .

ENV PORT=8881
EXPOSE 8881

CMD ["python", "server.py"]
