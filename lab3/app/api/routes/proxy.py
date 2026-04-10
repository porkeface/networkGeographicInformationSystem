from typing import Any

from fastapi import APIRouter, Depends, Query, Response

from app.schemas.common import (
    BBoxQuery,
    GatewayQuery,
    GeoJSONFeatureCollection,
    PointResponse,
    WFSQuery,
)
from app.services.gateway import gateway_dispatch
from app.services.wfs import get_geojson_features
from app.services.wmts import get_wmts_tile, get_wmts_tile_metadata

router = APIRouter()


@router.get("/point/{x}/{y}", response_model=PointResponse, summary="Point Echo")
async def get_point(x: float, y: float) -> PointResponse:
    return PointResponse(x=x, y=y)


@router.get("/bbox", response_model=BBoxQuery, summary="BBox Echo")
async def get_bbox(
    minx: float = Query(...),
    miny: float = Query(...),
    maxx: float = Query(...),
    maxy: float = Query(...),
) -> BBoxQuery:
    return BBoxQuery(minx=minx, miny=miny, maxx=maxx, maxy=maxy)


@router.get("/wmts/{layer}/{z}/{x}/{y}", summary="WMTS Tile Proxy")
async def wmts_proxy(layer: str, z: int, x: int, y: int) -> Response:
    return await get_wmts_tile(layer=layer, z=z, x=x, y=y)


@router.get("/wmts/metadata/{layer}", summary="WMTS Metadata")
async def wmts_metadata(layer: str) -> dict:
    return get_wmts_tile_metadata(layer=layer)


@router.get("/wfs/geojson", summary="WFS GeoJSON Proxy")
async def wfs_geojson(query: WFSQuery = Depends()) -> GeoJSONFeatureCollection:
    return await get_geojson_features(typename=query.typename, bbox=query.bbox)


@router.get("/gateway", summary="Unified Gateway", response_model=None)
async def gateway(query: GatewayQuery = Depends()) -> Any:
    return await gateway_dispatch(query)
