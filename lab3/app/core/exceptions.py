from __future__ import annotations

from fastapi import HTTPException


class UpstreamServiceError(HTTPException):
    def __init__(
        self,
        *,
        service: str,
        status_code: int,
        detail: str,
        upstream_status: int | None = None,
    ) -> None:
        payload = {
            "service": service,
            "message": detail,
        }
        if upstream_status is not None:
            payload["upstream_status"] = upstream_status
        super().__init__(status_code=status_code, detail=payload)
