"""Claude Sonnet 5.5 via the Emergent LLM key; every call returns parsed JSON or raises a clean 502."""

import json
import logging
import os
import uuid

from emergentintegrations.llm.chat import LlmChat, UserMessage
from fastapi import HTTPException

logger = logging.getLogger(__name__)

MODEL = ("anthropic", "claude-sonnet-5-5")


def _extract_json(text: str) -> dict:
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("no JSON object in response")
    return json.loads(text[start:end + 1])


async def ask_json(system: str, prompt: str) -> dict:
    # Non-streaming on purpose: the UI needs the complete structured JSON before it can render scores and lists.
    chat = LlmChat(
        api_key=os.environ["EMERGENT_LLM_KEY"],
        session_id=str(uuid.uuid4()),
        system_message=system + "\nRespond with ONLY one valid JSON object. No markdown, no commentary.",
    ).with_model(*MODEL)
    try:
        text = await chat.send_message(UserMessage(text=prompt))
        return _extract_json(text)
    except Exception as exc:
        logger.exception("AI call failed: %s", exc)
        raise HTTPException(status_code=502, detail="The AI service could not process this request. Please try again.")


def as_int(value, lo: int, hi: int) -> int:
    try:
        return max(lo, min(hi, int(round(float(value)))))
    except (TypeError, ValueError):
        return lo


def as_list(value) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(v).strip() for v in value if str(v).strip()]
