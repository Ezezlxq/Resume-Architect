import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routers import upload, ai, export, settings

app = FastAPI(
    title="Resume Architect API",
    description=(
        "AI-powered resume generation backend (AI Builder Space).\n\n"
        "**First-time setup (local dev):** Call `POST /api/settings/api-key` "
        "with your `sk_live_...` token from https://space.ai-builders.com/settings\n\n"
        "**Production:** `AI_BUILDER_TOKEN` is injected automatically."
    ),
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(settings.router, prefix="/api", tags=["Settings"])
app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(ai.router, prefix="/api", tags=["AI"])
app.include_router(export.router, prefix="/api", tags=["Export"])


@app.get("/api/health", tags=["Settings"])
async def health():
    import config
    return {
        "status": "ok",
        "version": "0.1.0",
        "api_key_configured": config.is_api_key_configured(),
        "model": config.DEFAULT_MODEL,
    }


# ── Serve the Next.js static build in production ──────────────────────────────
# When deployed, the Dockerfile builds the frontend and copies it to ./static/
# This mount must come LAST so it doesn't shadow the /api routes above.
static_dir = Path(__file__).parent / "static"
if static_dir.exists():
    app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="frontend")


# ── Entry point for local runs without Docker ──────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
