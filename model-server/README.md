# Resonix Model Server

FastAPI-based voice inference server for the Resonix platform.

## Quick Start

```bash
cd model-server

# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install base dependencies
pip install -r requirements.txt

# Install Kokoro TTS (CPU-optimized, recommended)
pip install kokoro>=0.9.2 misaki[en]

# Run the server
python main.py
```

Server starts at http://localhost:8000
API docs at http://localhost:8000/docs

## Without a TTS Model

The server runs in mock mode by default â€” it generates a sine wave tone
so you can test the full platform flow without installing any TTS model.

## Adding Kokoro ONNX (fastest option)

```bash
pip install kokoro-onnx
# Download model files from: https://github.com/thewh1teagle/kokoro-onnx/releases
# Place kokoro-v0_19.onnx and voices-v1.0.bin in the model-server/ directory
```

## Adding More Models

1. Create a new file in `models/` (e.g., `models/xtts.py`)
2. Implement a class with `async load()` and `async generate()` methods
3. Register it in `models/router.py` â†’ `ModelRouter.initialize()`
