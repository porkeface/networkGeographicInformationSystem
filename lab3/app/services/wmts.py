from __future__ import annotations

import time

from fastapi import Response, status

from app.core.config import settings
from app.core.exceptions import UpstreamServiceError
from app.services.http_client import get_upstream_response

tile_cache: dict[str, dict] = {}


async def get_wmts_tile(
    layer: str,
    z: int,
    x: int,
    y: int,
    tilematrixset: str | None = None,
    image_format: str | None = None,
) -> Response:
    matrix_set = tilematrixset or settings.default_tile_matrix_set
    media_type = image_format or settings.default_wmts_format
    tile_matrix = build_tile_matrix_identifier(matrix_set=matrix_set, z=z)
    cache_key = f"{layer}:{matrix_set}:{media_type}:{z}:{x}:{y}"
    cached = tile_cache.get(cache_key)
    if cached and time.time() - cached["timestamp"] < settings.cache_ttl_seconds:
        return Response(
            content=cached["data"],
            media_type=cached["media_type"],
            headers={"X-Tile-Cache": "HIT"},
        )

    params = {
        "service": "WMTS",
        "request": "GetTile",
        "version": "1.0.0",
        "layer": layer,
        "style": "",
        "format": media_type,
        "tilematrixset": matrix_set,
        "tilematrix": tile_matrix,
        "tilecol": x,
        "tilerow": y,
    }
    url = f"{settings.geoserver_base_url}{settings.wmts_path}"
    response = await get_upstream_response(service="wmts", url=url, params=params)

    if response.status_code != status.HTTP_200_OK:
        raise UpstreamServiceError(
            service="wmts",
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=_extract_wmts_error(response),
            upstream_status=response.status_code,
        )

    tile_cache[cache_key] = {
        "data": response.content,
        "timestamp": time.time(),
        "media_type": response.headers.get("content-type", media_type),
    }
    return Response(
        content=response.content,
        media_type=response.headers.get("content-type", media_type),
        headers={"X-Tile-Cache": "MISS"},
    )


def get_wmts_tile_metadata(layer: str) -> dict:
    return {
        "layer": layer,
        "format": settings.default_wmts_format,
        "tilematrixsets": ["EPSG:4326", "EPSG:3857"],
        "minZoom": 0,
        "maxZoom": 18,
        "bounds": [-180, -90, 180, 90],
    }


def _extract_wmts_error(response) -> str:
    text = response.text.strip()
    if not text:
        return "WMTS upstream request failed."
    return text[:500]


def build_tile_matrix_identifier(*, matrix_set: str, z: int) -> str:
    if ":" in matrix_set and matrix_set.upper().startswith("EPSG:"):
        return f"{matrix_set}:{z}"
    return str(z)
