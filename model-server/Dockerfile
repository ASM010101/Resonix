# ── Kokoro Model Server — GPU Docker image ──────────────────────────────────
# Base: PyTorch 2.4 + CUDA 12.4
FROM pytorch/pytorch:2.4.0-cuda12.4-cudnn9-runtime

WORKDIR /app

# System dependencies for soundfile and audio processing
RUN apt-get update && apt-get install -y --no-install-recommends \
    libsndfile1 ffmpeg git \
    && rm -rf /var/lib/apt/lists/*

# Install python packages
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir kokoro>=0.9.2 misaki[en]

# Pre-cache model weights during build to prevent download overhead at runtime
RUN python -c "from kokoro import KPipeline; KPipeline(lang_code='a'); print('Model weights cached!')"

# Copy source code and routes
COPY routes/ ./routes/
COPY models/ ./models/
COPY main.py .

ENV PORT=8880
EXPOSE 8880

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8880"]
