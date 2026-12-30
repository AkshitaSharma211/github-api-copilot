FROM node:22-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build
FROM python:3.12-slim

WORKDIR /app

# build-essential needed for a few packages (e.g. sentence-transformers deps) that
# don't ship prebuilt wheels for every platform
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --default-timeout=120 --retries 5 -r requirements.txt

ENV FASTEMBED_CACHE_PATH=/app/models
RUN python -c "from fastembed import TextEmbedding; TextEmbedding('BAAI/bge-small-en-v1.5')"
COPY . .
COPY --from=frontend /frontend/dist ./frontend/dist

# Render sets $PORT at runtime; shell form so the variable actually expands
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port $PORT"]
