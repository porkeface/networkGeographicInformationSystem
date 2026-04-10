from fastapi import FastAPI

from app.api.router import api_router
from app.core.config import settings
from app.core.handlers import add_exception_handlers


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="GeoServer proxy gateway built with FastAPI.",
    )
    add_exception_handlers(app)
    app.include_router(api_router)
    return app


app = create_app()
