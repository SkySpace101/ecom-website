from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings, overridable via environment variables or a .env file.

    Swap DATABASE_URL to a Postgres DSN (postgresql+psycopg://...) for production.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    PROJECT_NAME: str = "Meridian Commerce API"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./meridian.db"

    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Flat-rate shipping and free-shipping threshold; replace with a carrier
    # integration by swapping the shipping service.
    SHIPPING_FLAT_RATE: float = 5.99
    FREE_SHIPPING_THRESHOLD: float = 50.0
    TAX_RATE: float = 0.08


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
