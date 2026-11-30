from fastapi import APIRouter

from app.core.config import settings

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "model": settings.gemini_model,
        "gemini_key_configured": bool(settings.gemini_api_key),
    }

# Hello Pranav