from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Lab3 Geo Proxy"
    app_version: str = "0.1.0"
    geoserver_base_url: str = Field(
        default="http://localhost:8080/geoserver",
        description="GeoServer base URL.",
    )
    wmts_path: str = "/gwc/service/wmts"
    wfs_path: str = "/ows"
    request_timeout: float = 10.0
    cache_ttl_seconds: int = 300
    default_tile_matrix_set: str = "WebMercatorQuad"
    default_wmts_format: str = "image/png"
    default_wfs_version: str = "1.0.0"
    default_wfs_output_format: str = "application/json"
    cors_allow_origins: list[str] = Field(
        default_factory=lambda: [
            "http://127.0.0.1:5173",
            "http://localhost:5173",
        ]
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


settings = Settings()
