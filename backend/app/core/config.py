"""
Application configuration settings.
"""
from typing import List, Optional
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings."""

    # Application
    PROJECT_NAME: str = "AIOpsGPT"
    VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-me-in-production"

    # API
    API_V1_PREFIX: str = "/api/v1"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8000"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v):
        if isinstance(v, str):
            return [i.strip() for i in v.split(",")]
        return v

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://aiopsgpt:aiopsgpt_dev@localhost:5432/aiopsgpt"
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20

    # ClickHouse
    CLICKHOUSE_HOST: str = "localhost"
    CLICKHOUSE_PORT: int = 8123
    CLICKHOUSE_USER: str = "aiopsgpt"
    CLICKHOUSE_PASSWORD: str = "aiopsgpt_dev"
    CLICKHOUSE_DATABASE: str = "aiopsgpt"

    # Redis
    REDIS_URL: str = "redis://:aiopsgpt_dev@localhost:6379"
    REDIS_TTL: int = 3600

    # Kafka
    KAFKA_BOOTSTRAP_SERVERS: str = "localhost:9094"
    KAFKA_CONSUMER_GROUP: str = "aiopsgpt"

    # MinIO/S3
    MINIO_ENDPOINT: str = "localhost:9010"
    MINIO_ACCESS_KEY: str = "aiopsgpt"
    MINIO_SECRET_KEY: str = "aiopsgpt_dev"
    MINIO_BUCKET: str = "aiopsgpt"
    MINIO_SECURE: bool = False

    # OpenAI/LLM
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4-turbo"
    OPENAI_EMBEDDING_MODEL: str = "text-embedding-3-small"
    OPENAI_MAX_TOKENS: int = 4096
    OPENAI_TEMPERATURE: float = 0.1

    # Azure OpenAI (optional)
    AZURE_OPENAI_ENDPOINT: Optional[str] = None
    AZURE_OPENAI_API_KEY: Optional[str] = None
    AZURE_OPENAI_DEPLOYMENT: Optional[str] = None

    # Authentication
    JWT_SECRET_KEY: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # OAuth/OIDC
    OAUTH_ENABLED: bool = False
    OAUTH_PROVIDER: Optional[str] = None  # okta, azure, auth0
    OAUTH_CLIENT_ID: Optional[str] = None
    OAUTH_CLIENT_SECRET: Optional[str] = None
    OAUTH_ISSUER: Optional[str] = None

    # Multi-tenancy
    MULTI_TENANT_ENABLED: bool = False
    DEFAULT_TENANT_ID: str = "default"

    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW: int = 60

    # Integrations
    PROMETHEUS_URL: Optional[str] = None
    PAGERDUTY_API_KEY: Optional[str] = None
    SLACK_BOT_TOKEN: Optional[str] = None
    SERVICENOW_INSTANCE: Optional[str] = None
    SERVICENOW_USERNAME: Optional[str] = None
    SERVICENOW_PASSWORD: Optional[str] = None

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
