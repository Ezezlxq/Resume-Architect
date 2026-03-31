"""
Settings router — configure the AI Builder token at runtime via Swagger UI.
Open http://localhost:8000/docs → Settings → POST /api/settings/api-key
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import config

router = APIRouter()


class ApiKeyRequest(BaseModel):
    api_key: str


class StatusResponse(BaseModel):
    api_key_configured: bool
    message: str


@router.post("/settings/api-key", response_model=StatusResponse)
async def set_api_key(req: ApiKeyRequest):
    """
    Set your AI_BUILDER_TOKEN for this session.
    Your token starts with 'sk_live_' — find it at https://space.ai-builders.com/settings
    """
    if not req.api_key.startswith("sk_"):
        raise HTTPException(
            status_code=400,
            detail="Invalid token format. AI Builder tokens start with 'sk_'",
        )
    config.set_api_key(req.api_key)
    return StatusResponse(
        api_key_configured=True,
        message="Token set successfully for this session.",
    )


@router.get("/settings/status", response_model=StatusResponse)
async def get_status():
    """Check whether the AI Builder token is configured."""
    configured = config.is_api_key_configured()
    return StatusResponse(
        api_key_configured=configured,
        message="Ready" if configured else (
            "Token not set — call POST /api/settings/api-key "
            "or add AI_BUILDER_TOKEN=sk_live_... to backend/.env"
        ),
    )
