import logging
from typing import Optional
from fastapi import Header, HTTPException, status

from app.core.config import settings

logger = logging.getLogger(__name__)


def verify_service_auth(
    x_service_auth: Optional[str] = Header(
        None,
        description="Optional internal service secret token for Java Booking Service -> Python AI Service communication",
    ),
) -> bool:
    """
    Validates inter-service authentication.
    
    If settings.require_service_auth is True, rejects unauthenticated requests with HTTP 401.
    If False, permits requests (allows local browser and development calls).
    """
    if not settings.require_service_auth:
        return True

    if not x_service_auth or x_service_auth != settings.internal_service_key:
        logger.warning("Unauthorized inter-service request rejected: invalid or missing X-Service-Auth header.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized: Invalid or missing X-Service-Auth inter-service token.",
            headers={"WWW-Authenticate": "ApiKey"},
        )

    return True
