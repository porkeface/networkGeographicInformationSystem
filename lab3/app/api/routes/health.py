from fastapi import APIRouter

from app.schemas.common import HealthResponse

router = APIRouter()


@router.get("/", summary="Root")
async def root() -> dict[str, str]:
    return {"message": "Hello GIS"}


@router.get("/health", response_model=HealthResponse, summary="Health Check")
async def health_check() -> HealthResponse:
    return HealthResponse(status="ok")

