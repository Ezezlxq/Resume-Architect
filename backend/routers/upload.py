"""
Upload router: receives the 3 files, extracts text, calls the AI to
parse them into a structured ResumeData JSON ready for the frontend.
"""
import uuid
import json
import re
import traceback
from typing import Optional

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from openai import OpenAI

import config
from utils.parsers import extract_text

router = APIRouter()

# Max characters sent to the AI per file (avoid token-limit errors)
# 30k chars ≈ ~10k tokens per file, 3 files ≈ 30k tokens input
# Most LLMs support 32k-128k context, so this is well within limits
MAX_CHARS = 30000


@router.post("/upload/parse-test")
async def parse_test(
    jd: UploadFile = File(...),
    long_resume: UploadFile = File(...),
    short_resume: UploadFile = File(...),
):
    """
    Debug endpoint: shows exactly what text was extracted from each file,
    WITHOUT calling the AI. Use this to diagnose file parsing issues.
    Open http://localhost:8000/docs → POST /api/upload/parse-test
    """
    results = {}
    for name, f in [("jd", jd), ("long_resume", long_resume), ("short_resume", short_resume)]:
        try:
            text = await extract_text(f)
            results[name] = {
                "filename": f.filename,
                "chars": len(text),
                "preview": text[:500],
                "ok": True,
            }
        except Exception as e:
            results[name] = {"filename": f.filename, "ok": False, "error": str(e)}
    return results


@router.post("/upload")
async def upload_files(
    jd: UploadFile = File(...),
    long_resume: UploadFile = File(...),
    short_resume: UploadFile = File(...),
    template: str = Form("consulting"),
):
    # 1. Validate token
    try:
        config.get_api_key()
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))

    # 2. Extract text — each error gives a clear message
    try:
        jd_text = await extract_text(jd)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read JD file: {e}")

    try:
        long_resume_text = await extract_text(long_resume)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read Long Resume file: {e}")

    try:
        short_resume_text = await extract_text(short_resume)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read Short Resume file: {e}")

    # 3. Truncate to avoid token-limit errors
    jd_text = jd_text[:MAX_CHARS]
    long_resume_text = long_resume_text[:MAX_CHARS]
    short_resume_text = short_resume_text[:MAX_CHARS]

    # 4. Log extracted text lengths for debugging
    print(f"[upload] Extracted text lengths — JD: {len(jd_text)} chars, "
          f"Long Resume: {len(long_resume_text)} chars, "
          f"Short Resume: {len(short_resume_text)} chars")

    if not jd_text.strip():
        raise HTTPException(status_code=400, detail="JD file appears empty after parsing")
    if not long_resume_text.strip():
        raise HTTPException(status_code=400, detail="Long Resume file appears empty after parsing")
    if not short_resume_text.strip():
        raise HTTPException(status_code=400, detail="Short Resume file appears empty after parsing")

    # 5. Call AI
    try:
        resume_data = await _assemble_resume(jd_text, long_resume_text, short_resume_text)
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()  # print full stack trace to backend logs
        raise HTTPException(status_code=500, detail=f"AI call failed: {e}")

    return {
        "session_id": str(uuid.uuid4()),
        "template": template,
        "resume": resume_data,
    }


async def _assemble_resume(jd: str, long_resume: str, short_resume: str) -> dict:
    system_prompt = """You are an expert resume consultant with experience at McKinsey, BCG, and top recruiting firms.

Your task:
1. Read ALL THREE documents carefully — Job Description, Long Resume, and Short Resume.
2. Extract the candidate's personal info (name, email, phone, linkedin, location) from the Long Resume or Short Resume.
3. Extract ALL education entries from the Long Resume.
4. Identify the 3-5 most critical requirements from the Job Description.
5. Select the most relevant experiences from the Long Resume and rewrite bullet points to emphasise quantified impact and keyword alignment.
6. Match the concise, high-signal style of the Short Resume.

CRITICAL RULES:
- You MUST extract real personal info from the uploaded documents. Do NOT invent or leave blank.
- You MUST include ALL education entries found in the resumes.
- Respond with a single valid JSON object only. No markdown, no explanation, no backticks."""

    user_prompt = f"""## Job Description
{jd}

## Long Resume (Full Experience Database)
{long_resume}

## Short Resume (Style Reference)
{short_resume}

---
Return ONLY a JSON object (no markdown fences) with this exact schema:
{{
  "name": "string",
  "email": "string",
  "phone": "string",
  "linkedin": "string or null",
  "location": "string",
  "education": [
    {{
      "id": "edu-1",
      "school": "string",
      "degree": "string",
      "major": "string",
      "period": "string",
      "gpa": "string or null",
      "awards": ["string"]
    }}
  ],
  "experiences": [
    {{
      "id": "exp-1",
      "company": "string",
      "title": "string",
      "location": "string",
      "period": "string",
      "bullets": [
        {{
          "id": "b-1-1",
          "text": "rewritten bullet point",
          "aiSuggestion": null
        }}
      ]
    }}
  ],
  "skills": [
    {{
      "category": "string",
      "items": ["string"]
    }}
  ]
}}

Select 3-5 most relevant experiences, each with 2-4 bullets. Prioritise relevance to the JD.
Include ALL education entries and accurate personal info from the uploaded documents."""

    client = OpenAI(
        api_key=config.get_api_key(),
        base_url=config.AI_BUILDER_BASE_URL,
    )

    # Try primary model, then fallbacks
    models_to_try = [config.DEFAULT_MODEL] + config.FALLBACK_MODELS
    last_error = None

    for model in models_to_try:
        try:
            print(f"[upload] trying model: {model}")
            response = client.chat.completions.create(
                model=model,
                max_tokens=6000,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            )
            raw = (response.choices[0].message.content or "").strip()
            if not raw:
                print(f"[upload] {model} returned empty response, trying next")
                continue

            parsed = _extract_json(raw)
            if parsed is not None:
                print(f"[upload] success with model: {model}")
                return parsed

            print(f"[upload] {model} JSON parse failed, trying next. Raw: {raw[:100]}")
        except Exception as e:
            print(f"[upload] {model} error: {e}")
            last_error = e
            continue

    raise HTTPException(
        status_code=502,
        detail=f"All AI models failed. Last error: {last_error}. "
               f"Check that your AI_BUILDER_TOKEN is valid and the API is reachable.",
    )


def _extract_json(text: str) -> Optional[dict]:
    """Try several strategies to extract a JSON object from the AI response."""
    # Strategy 1: direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Strategy 2: strip markdown fences ```json ... ```
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fence:
        try:
            return json.loads(fence.group(1))
        except json.JSONDecodeError:
            pass

    # Strategy 3: find first { ... } block
    brace = re.search(r"\{.*\}", text, re.DOTALL)
    if brace:
        try:
            return json.loads(brace.group(0))
        except json.JSONDecodeError:
            pass

    return None
