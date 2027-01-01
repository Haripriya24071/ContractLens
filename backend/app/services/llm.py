"""Provider-agnostic LLM wrapper using httpx (no fragile SDK version lock-in).

Reads LLM_PROVIDER, LLM_API_KEY, LLM_MODEL, LLM_BASE_URL from environment.
Supports: openai, gemini (OpenAI-compatible endpoint), anthropic, compatible.
"""
import json
import os
import re
from typing import Any, Optional
import httpx


def is_llm_configured() -> bool:
    return bool(os.getenv("LLM_API_KEY", "").strip())


def get_llm_status() -> dict[str, str]:
    provider = os.getenv("LLM_PROVIDER", "openai").strip().lower()
    model = os.getenv("LLM_MODEL", "gpt-4o-mini").strip()
    return {
        "configured": "true" if is_llm_configured() else "false",
        "provider": provider,
        "model": model,
    }


def _strip_code_fences(text: str) -> str:
    s = text.strip()
    m = re.match(r"^```(?:json)?\s*\n(.*?)\n```$", s, flags=re.DOTALL | re.IGNORECASE)
    if m:
        return m.group(1).strip()
    return s


def call_llm(system_prompt: str, user_prompt: str, json_mode: bool = False, timeout: float = 45.0) -> Optional[str]:
    api_key = os.getenv("LLM_API_KEY", "").strip()
    if not api_key:
        return None

    provider = os.getenv("LLM_PROVIDER", "openai").strip().lower()
    model = os.getenv("LLM_MODEL", "").strip()
    base_url = os.getenv("LLM_BASE_URL", "").strip().rstrip("/")

    if provider == "anthropic":
        url = f"{base_url or 'https://api.anthropic.com'}/v1/messages"
        headers = {
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }
        payload: dict[str, Any] = {
            "model": model or "claude-3-5-haiku-latest",
            "max_tokens": 2048,
            "system": system_prompt,
            "messages": [{"role": "user", "content": user_prompt}],
        }
        with httpx.Client(timeout=timeout) as client:
            resp = client.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["content"][0]["text"]

    # OpenAI, Gemini OpenAI-compat, or custom compatible endpoint
    if provider == "gemini":
        url = f"{base_url or 'https://generativelanguage.googleapis.com/v1beta/openai'}/chat/completions"
        default_model = "gemini-2.0-flash"
    else:
        url = f"{base_url or 'https://api.openai.com/v1'}/chat/completions"
        default_model = "gpt-4o-mini"

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": model or default_model,
        "temperature": 0.0,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    with httpx.Client(timeout=timeout) as client:
        resp = client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]


def call_llm_json(system_prompt: str, user_prompt: str, timeout: float = 45.0) -> Optional[dict[str, Any]]:
    raw = call_llm(system_prompt, user_prompt, json_mode=True, timeout=timeout)
    if not raw:
        return None
    cleaned = _strip_code_fences(raw)
    return json.loads(cleaned)
