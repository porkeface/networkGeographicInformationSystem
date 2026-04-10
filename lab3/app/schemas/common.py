from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, model_validator


class HealthResponse(BaseModel):
    status: str


class PointResponse(BaseModel):
    x: float
    y: float


class BBoxQuery(BaseModel):
    minx: float
    miny: float
    maxx: float
    maxy: float

    @model_validator(mode="after")
    def validate_bounds(self) -> "BBoxQuery":
        if self.minx >= self.maxx or self.miny >= self.maxy:
            raise ValueError("Invalid bbox: minimum bounds must be smaller than maximum bounds.")
        return self


class GatewayQuery(BaseModel):
    service: Literal["wmts", "wfs"] = Field(..., description="Target service type.")
    layer: str | None = None
    typename: str | None = None
    z: int | None = Field(default=None, ge=0)
    x: int | None = Field(default=None, ge=0)
    y: int | None = Field(default=None, ge=0)
    bbox: str | None = None
    tilematrixset: str | None = None
    format: str | None = None


class WFSQuery(BaseModel):
    typename: str
    bbox: str | None = None


class GeoJSONFeature(BaseModel):
    type: Literal["Feature"] = "Feature"
    geometry: dict[str, Any] | None = None
    properties: dict[str, Any] = Field(default_factory=dict)
    id: str | int | None = None


class GeoJSONFeatureCollection(BaseModel):
    type: Literal["FeatureCollection"] = "FeatureCollection"
    features: list[GeoJSONFeature]
    numberReturned: int = 0
    bbox: list[float] | None = None
