"""
Multi-provider LLM wrapper.

call_llm(prompt) → str   — uses the provider set in LLM_PROVIDER env var (default: qwen)
call_claude(prompt) → str — backward-compat alias (kept so existing code / tests don't break)

Supported providers:
  qwen      — Alibaba DashScope (Qwen) via OpenAI-compatible endpoint
  anthropic — Anthropic Claude
  deepseek  — DeepSeek via OpenAI-compatible endpoint
  openai    — OpenAI

Falls back to FALLBACK_NUDGE on any API error so the coaching loop never goes dark.
"""

import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

# ── Provider defaults ──────────────────────────────────────────────────────────

_DEFAULT_MODELS: dict[str, str] = {
    "qwen": "qwen-plus",
    "anthropic": "claude-sonnet-4-6",
    "deepseek": "deepseek-chat",
    "openai": "gpt-4o-mini",
}

_DASHSCOPE_BASE_URL = "https://dashscope.aliyuncs.com/compatible-mode/v1"
_DEEPSEEK_BASE_URL = "https://api.deepseek.com"

# ── Lazy clients ──────────────────────────────────────────────────────────────

_anthropic_client = None
_openai_clients: dict[str, object] = {}   # keyed by base_url or "openai"


def _get_anthropic():
    global _anthropic_client
    if _anthropic_client is None:
        import anthropic
        if not settings.anthropic_api_key:
            raise ValueError("ANTHROPIC_API_KEY is required when llm_provider=anthropic")
        _anthropic_client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
    return _anthropic_client


def _get_openai_compat(base_url: str, api_key: str):
    if base_url not in _openai_clients:
        from openai import AsyncOpenAI
        _openai_clients[base_url] = AsyncOpenAI(api_key=api_key, base_url=base_url)
    return _openai_clients[base_url]


def _get_openai_native():
    if "openai" not in _openai_clients:
        from openai import AsyncOpenAI
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is required when llm_provider=openai")
        _openai_clients["openai"] = AsyncOpenAI(api_key=settings.openai_api_key)
    return _openai_clients["openai"]


# ── Core call ─────────────────────────────────────────────────────────────────

async def call_llm(
    prompt: str,
    max_tokens: int = 400,
    provider: Optional[str] = None,
    model: Optional[str] = None,
    fallback: Optional[str] = None,
) -> str:
    """
    Call the configured LLM and return the text response.
    On any API error, returns fallback (or FALLBACK_NUDGE if not specified).
    """
    from app.coaching.prompts import FALLBACK_NUDGE

    default_fallback = fallback if fallback is not None else FALLBACK_NUDGE
    provider = provider or settings.llm_provider
    model = model or settings.llm_model or _DEFAULT_MODELS.get(provider, "qwen-plus")

    try:
        if provider == "anthropic":
            client = _get_anthropic()
            response = await client.messages.create(
                model=model,
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}],
            )
            return response.content[0].text

        elif provider == "qwen":
            if not settings.dashscope_api_key:
                raise ValueError("DASHSCOPE_API_KEY is required when llm_provider=qwen")
            client = _get_openai_compat(_DASHSCOPE_BASE_URL, settings.dashscope_api_key)
            response = await client.chat.completions.create(
                model=model,
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message.content or default_fallback

        elif provider == "deepseek":
            if not settings.deepseek_api_key:
                raise ValueError("DEEPSEEK_API_KEY is required when llm_provider=deepseek")
            client = _get_openai_compat(_DEEPSEEK_BASE_URL, settings.deepseek_api_key)
            response = await client.chat.completions.create(
                model=model,
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message.content or default_fallback

        elif provider == "openai":
            client = _get_openai_native()
            response = await client.chat.completions.create(
                model=model,
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message.content or default_fallback

        else:
            logger.error("Unknown llm_provider=%s — using fallback", provider)
            return default_fallback

    except Exception as e:
        logger.error("LLM error (provider=%s model=%s): %s — using fallback", provider, model, e)
        return default_fallback


# ── Backward-compat alias ─────────────────────────────────────────────────────

async def call_claude(
    prompt: str,
    max_tokens: int = 400,
    model: str = "claude-sonnet-4-6",
    fallback: Optional[str] = None,
) -> str:
    """Backward-compat alias. Explicitly routes to Anthropic regardless of llm_provider."""
    return await call_llm(
        prompt=prompt,
        max_tokens=max_tokens,
        provider="anthropic",
        model=model,
        fallback=fallback,
    )
