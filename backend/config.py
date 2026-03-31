"""
Central configuration for AI Builder Space integration.

The AI_BUILDER_TOKEN can be set in three ways (priority order):
  1. Runtime: POST /api/settings/api-key  (stored in memory for the session)
  2. .env file in the backend/ directory
  3. Environment variable AI_BUILDER_TOKEN (automatically injected in production)
"""
import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

# AI Builder Space API endpoint (OpenAI-compatible)
AI_BUILDER_BASE_URL = "https://space.ai-builders.com/backend/v1"

# Model priority list — first working model is used
# deepseek and grok-4-fast both handle Chinese well
DEFAULT_MODEL = "deepseek"
FALLBACK_MODELS = ["grok-4-fast", "kimi-k2.5"]

# In-memory override (set at runtime via /api/settings/api-key)
_runtime_api_key: Optional[str] = None


def get_api_key() -> str:
    key = _runtime_api_key or os.getenv("AI_BUILDER_TOKEN", "")
    if not key:
        raise ValueError(
            "AI_BUILDER_TOKEN is not set. "
            "Use POST /api/settings/api-key to configure it, "
            "or add AI_BUILDER_TOKEN=sk_live_... to backend/.env"
        )
    return key


def set_api_key(key: str) -> None:
    global _runtime_api_key
    _runtime_api_key = key


def is_api_key_configured() -> bool:
    return bool(_runtime_api_key or os.getenv("AI_BUILDER_TOKEN", ""))
