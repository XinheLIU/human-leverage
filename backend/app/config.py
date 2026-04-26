from pathlib import Path
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # LLM provider selection
    llm_provider: str = "qwen"   # "qwen" | "anthropic" | "deepseek" | "openai"
    llm_model: Optional[str] = None  # None = use provider default

    # API keys — only the key matching llm_provider is required for LLM calls
    anthropic_api_key: Optional[str] = None   # required if llm_provider="anthropic"
    openai_api_key: Optional[str] = None      # required for embeddings (RAG)
    dashscope_api_key: Optional[str] = None   # required if llm_provider="qwen"
    deepseek_api_key: Optional[str] = None    # required if llm_provider="deepseek"

    # Local DB (Phase 1)
    db_path: str = "data/human-leverage.db"

    # Supabase (Phase 6 — optional until cloud migration)
    supabase_url: Optional[str] = None
    supabase_anon_key: Optional[str] = None
    supabase_service_role_key: Optional[str] = None
    supabase_jwt_secret: Optional[str] = None

    # Telegram (Phase 6 — optional until cloud migration)
    telegram_bot_token: Optional[str] = None
    telegram_webhook_secret: Optional[str] = None
    telegram_bot_username: Optional[str] = None

    # App
    app_env: str = "development"
    webhook_base_url: str = ""
    port: int = 8000

    @property
    def telegram_enabled(self) -> bool:
        return bool(self.telegram_bot_token)

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()  # type: ignore[call-arg]
