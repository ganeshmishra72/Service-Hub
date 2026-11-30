from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Service HUB AI Service"
    app_version: str = "0.1.0"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.1-flash-lite"
    internal_service_key: str = "servicehub-internal-secret-2026"
    require_service_auth: bool = False
    cnn_model_dir: str = "models/service_classifier/v1"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()