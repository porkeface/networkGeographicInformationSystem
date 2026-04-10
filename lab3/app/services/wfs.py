from __future__ import annotations

import json

from fastapi import status

from app.core.config import settings
from app.core.exceptions import UpstreamServiceError
from app.schemas.common import GeoJSONFeature, GeoJSONFeatureCollection
from app.services.http_client import get_upstream_response
from app.services.parsers import parse_bbox_string


async def get_geojson_features(
    typename: str,
    bbox: str | None = None,
) -> GeoJSONFeatureCollection:
    parsed_bbox = parse_bbox_string(bbox)
    params = {
        "service": "WFS",
        "version": settings.default_wfs_version,
        "request": "GetFeature",
        "typeName": typename,
        "outputFormat": settings.default_wfs_output_format,
    }
    if parsed_bbox:
        params["bbox"] = bbox

    url = f"{settings.geoserver_base_url}{settings.wfs_path}"
    response = await get_upstream_response(service="wfs", url=url, params=params)

    if response.status_code != status.HTTP_200_OK:
        raise UpstreamServiceError(
            service="wfs",
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=_extract_upstream_error(response),
            upstream_status=response.status_code,
        )

    try:
        data = response.json()
    except json.JSONDecodeError as exc:
        raise UpstreamServiceError(
            service="wfs",
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="WFS upstream returned a non-JSON response.",
            upstream_status=response.status_code,
        ) from exc

    features: list[GeoJSONFeature] = []
    for member in data.get("features", []):
        features.append(
            GeoJSONFeature(
                geometry=member.get("geometry"),
                properties=member.get("properties", {}),
                id=member.get("id"),
            )
        )

    return GeoJSONFeatureCollection(
        features=features,
        numberReturned=len(features),
        bbox=[
            parsed_bbox.minx,
            parsed_bbox.miny,
            parsed_bbox.maxx,
            parsed_bbox.maxy,
        ]
        if parsed_bbox
        else None,
    )


def _extract_upstream_error(response) -> str:
    content_type = response.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            payload = response.json()
        except json.JSONDecodeError:
            return "WFS upstream request failed."
        return str(payload)

    text = response.text.strip()
    if not text:
        return "WFS upstream request failed."
    return text[:500]
