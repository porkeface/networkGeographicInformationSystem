from __future__ import annotations

import httpx
from fastapi import status

from app.core.config import settings
from app.core.exceptions import UpstreamServiceError


def build_async_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=settings.request_timeout)


async def get_upstream_response(
    *,
    service: str,
    url: str,
    params: dict,
) -> httpx.Response:
    try:
        async with build_async_client() as client:
            response = await client.get(url, params=params)
    except httpx.TimeoutException as exc:
        raise UpstreamServiceError(
            service=service,
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="Upstream service request timed out.",
        ) from exc
    except httpx.HTTPError as exc:
        raise UpstreamServiceError(
            service=service,
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to connect to upstream service.",
        ) from exc

    return response
