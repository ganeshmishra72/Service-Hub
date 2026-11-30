from fastapi import Request
from fastapi.responses import JSONResponse
from app.services.image_service import ImageProcessingError


async def image_processing_exception_handler(request: Request, exc: ImageProcessingError):
    return JSONResponse(
        status_code=400,
        content={
            "error": "InvalidImageError",
            "message": str(exc),
            "detail": "Please provide a valid, uncorrupted JPEG, PNG, or WEBP image.",
        },
    )


async def general_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error": "InternalServerError",
            "message": "An error occurred while processing the request.",
            "detail": str(exc),
        },
    )
