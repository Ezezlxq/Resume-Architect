"""
AI router: per-bullet optimization endpoint called from the Refiner UI.
"""
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from openai import OpenAI

import config

router = APIRouter()


class OptimizeBulletRequest(BaseModel):
    text: str
    jd_context: Optional[str] = None


class OptimizeBulletResponse(BaseModel):
    suggestion: str


@router.post("/ai/optimize-bullet", response_model=OptimizeBulletResponse)
async def optimize_bullet(req: OptimizeBulletRequest):
    if not req.text or len(req.text.strip()) < 10:
        raise HTTPException(status_code=400, detail="Bullet text too short")

    try:
        client = OpenAI(
            api_key=config.get_api_key(),
            base_url=config.AI_BUILDER_BASE_URL,
        )
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))

    jd_section = (
        f"\n\nJob Description context:\n{req.jd_context}"
        if req.jd_context
        else ""
    )

    prompt = f"""Rewrite the following resume bullet point to be more impactful.

Rules:
- Start with a strong action verb
- Include quantified results where possible (numbers, percentages, dollar amounts)
- Be concise — target 1-2 lines maximum
- Maintain factual accuracy (do not invent numbers not implied by the original)
- Use consulting / finance industry tone
- Return ONLY the rewritten bullet, no explanation{jd_section}

Original bullet:
{req.text}"""

    response = client.chat.completions.create(
        model=config.DEFAULT_MODEL,
        max_tokens=300,
        messages=[{"role": "user", "content": prompt}],
    )

    suggestion = response.choices[0].message.content.strip()
    suggestion = suggestion.lstrip("•-– ").strip()

    return OptimizeBulletResponse(suggestion=suggestion)
