import os
from pydantic import BaseModel


class Settings(BaseModel):
    env: str = os.getenv("ENV", "development")
    api_host: str = os.getenv("API_HOST", "0.0.0.0")
    api_port: int = int(os.getenv("API_PORT", "8000"))
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql+asyncpg://postgres:postgres@localhost:5432/bolsadb",
    )
    allowed_origins: list[str] = (
        os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    )
    rate_limit_default: str = os.getenv("RATE_LIMIT_DEFAULT", "30/minute")
    finnhub_api_key: str | None = os.getenv("FINNHUB_API_KEY")
    redis_url: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")


settings = Settings()