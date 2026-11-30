# ==============================================================================
# Service HUB - AI Diagnostic Microservice (Member 3)
# Multi-stage production container with PyTorch MobileNetV2 & Gemini Integration
# ==============================================================================

# Use official lightweight Python 3.11 slim image
FROM python:3.11-slim

# Prevent Python from writing .pyc files and enable immediate stdout flushing
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

# Install essential system build dependencies and runtime libraries for Pillow & PyTorch
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libjpeg-dev \
    zlib1g-dev \
    libglib2.0-0 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Set container working directory
WORKDIR /app

# Copy dependency specifications
COPY requirements.txt /app/requirements.txt

# Step 1: Install lightweight CPU-optimized PyTorch wheels (~160MB vs 2GB CUDA bundle)
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu

# Step 2: Install remaining application dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy trained  model checkpoints, taxonomy labels, and metadata
COPY models /app/models

# Copy application source code and web frontend
COPY app /app/app
COPY frontend /app/frontend

# Create non-root system user for security compliance
RUN adduser --disabled-password --gecos "" appuser && \
    chown -R appuser:appuser /app

USER appuser

# Expose internal microservice port
EXPOSE 8000

# Container healthcheck testing /health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

# Launch production ASGI server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
