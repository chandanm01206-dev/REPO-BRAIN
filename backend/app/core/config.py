import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "RepoBrain API"
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api"

    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", "sqlite:///./repobrain.db"
    )
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    NEO4J_URI: str = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    NEO4J_USER: str = os.getenv("NEO4J_USER", "neo4j")
    NEO4J_PASSWORD: str = os.getenv("NEO4J_PASSWORD", "password")

    S3_ENDPOINT: str = os.getenv("S3_ENDPOINT", "http://localhost:9000")
    S3_BUCKET: str = os.getenv("S3_BUCKET", "repobrain-artifacts")

    LITELLM_MODEL: str = os.getenv("LITELLM_MODEL", "deepseek-ai/deepseek-v4-pro")
    NVIDIA_API_KEY: str = os.getenv(
        "NVIDIA_API_KEY", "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"
    )
    NVIDIA_BASE_URL: str = os.getenv(
        "NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1"
    )

    class Config:
        case_sensitive = True

settings = Settings()
