from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@db:5432/crm"
    TEST_DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@db:5432/crm_test"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
