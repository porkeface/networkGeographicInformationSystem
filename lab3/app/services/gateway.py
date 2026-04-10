from fastapi import HTTPException, Response, status

from app.schemas.common import GatewayQuery
from app.services.wfs import get_geojson_features
from app.services.wmts import get_wmts_tile


async def gateway_dispatch(query: GatewayQuery) -> Response | dict:
    if query.service == "wmts":
        if None in (query.layer, query.z, query.x, query.y):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="WMTS gateway requires layer, z, x and y.",
            )
        return await get_wmts_tile(
            layer=query.layer,
            z=query.z,
            x=query.x,
            y=query.y,
            tilematrixset=query.tilematrixset,
            image_format=query.format,
        )

    if query.service == "wfs":
        if not query.typename:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="WFS gateway requires typename.",
            )
        return await get_geojson_features(
            typename=query.typename,
            bbox=query.bbox,
        )

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Unsupported service type.",
    )
