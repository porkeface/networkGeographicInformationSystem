from __future__ import annotations

from fastapi import HTTPException, status

from app.schemas.common import BBoxQuery


def parse_bbox_string(bbox: str | None) -> BBoxQuery | None:
    if bbox is None or not bbox.strip():
        return None

    parts = [part.strip() for part in bbox.split(",")]
    if len(parts) != 4:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="bbox must contain exactly four comma-separated numbers.",
        )

    try:
        values = [float(part) for part in parts]
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="bbox contains non-numeric values.",
        ) from exc

    return BBoxQuery(minx=values[0], miny=values[1], maxx=values[2], maxy=values[3])
