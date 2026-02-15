from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # App
    APP_NAME: str = "Resume AI Service"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/aijianli"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"

    # Claude API
    ANTHROPIC_API_KEY: str = ""

    # Storage (R2/S3)
    R2_ACCOUNT_ID: str = ""
    R2_ACCESS_KEY_ID: str = ""
    R2_SECRET_ACCESS_KEY: str = ""
    R2_BUCKET_NAME: str = "aijianli"
    R2_PUBLIC_URL: str = ""

    # JWT
    JWT_SECRET: str = "your-secret-key"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
