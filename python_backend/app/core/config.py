from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    PORT: int = 8000

    # PostgreSQL
    DATABASE_URL: str = "postgresql+asyncpg://banking_user:banking_pass@postgres:5432/banking_transactions"
    DB_ECHO: bool = False

    # Redis
    REDIS_URL: str = "redis://redis:6379/0"
    REDIS_PASSWORD: str = ""

    # JWT — must match the Node account-service secret
    JWT_SECRET: str = "dev_secret_change_in_prod"
    JWT_ALGORITHM: str = "HS256"

    # Inter-service
    ACCOUNT_SERVICE_URL: str = "http://account-service:3001"

    CORS_ORIGINS: List[str] = ["*"]

    class Config:
        env_file = ".env"


settings = Settings()
