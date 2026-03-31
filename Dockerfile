# ── Stage 1: Build the Next.js frontend ──────────────────────────────────────
FROM node:18-slim AS frontend-builder

WORKDIR /app/frontend

# Install dependencies first (cached layer)
COPY frontend/package*.json ./
RUN npm ci

# Copy source and build static files
COPY frontend/ .
RUN npm run build
# Output is in /app/frontend/out/


# ── Stage 2: Python backend + static frontend files ───────────────────────────
FROM python:3.11-slim

WORKDIR /app

# Install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source
COPY backend/ .

# Copy the Next.js static build into backend/static/
# FastAPI will serve these files at runtime
COPY --from=frontend-builder /app/frontend/out ./static

# PORT is set at runtime by Koyeb — default to 8000
EXPOSE 8000

# Use shell form so ${PORT:-8000} expands correctly
CMD sh -c "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"
