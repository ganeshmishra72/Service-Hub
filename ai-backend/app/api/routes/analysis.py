from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends, status

from app.models.schemas import (
    AnalysisResponse,
    ClarificationRequest,
    ClarificationResponse,
    PROBLEM_TAXONOMY,
)
from app.api.deps import verify_service_auth
from app.services.image_service import preprocess_image, ImageProcessingError
from app.services.gemini_service import gemini_analyzer
from app.services.recommendation_service import recommendation_service

router = APIRouter(prefix="/api/v1/ai", tags=["AI Diagnostic Analysis"])

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "application/octet-stream",  # Fallback for some clients
}

MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB limit


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze uploaded image and return diagnostic diagnosis and recommendation",
)
async def analyze_problem_image(
    image: UploadFile = File(..., description="Problem image file (JPEG, PNG, WEBP)"),
    description: Optional[str] = Form(
        None, description="Optional customer description explaining the issue"
    ),
    mode: Optional[str] = Form(
        "hybrid", description="AI Diagnostic Engine Mode: 'hybrid', 'cnn', 'langchain', or 'gemini'"
    ),
    _authorized: bool = Depends(verify_service_auth),
) -> AnalysisResponse:
    """
    Core Hybrid AI Diagnostic endpoint consumed by Customer frontend and Java Booking Service.
    
    - Validates image content-type and size.
    - Runs pre-processing (orientation fix, resizing, color normalization).
    - Routes dynamically through Hybrid Recommendation Engine:
      * High CNN confidence (>= 0.80): Local CNN inference
      * Medium CNN confidence (0.50 - 0.79): CNN + LangChain contradiction & reasoning
      * Low CNN confidence (< 0.50): Gemini Multimodal Vision API fallback
      * Supports explicit engine mode overrides ('cnn', 'langchain', 'gemini')
    """
    if image.content_type and image.content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{image.content_type}'. Please upload JPEG, PNG, or WEBP.",
        )

    file_bytes = await image.read()

    if not file_bytes or len(file_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded image file is empty.",
        )

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {MAX_FILE_SIZE // (1024 * 1024)} MB.",
        )

    try:
        processed_image = preprocess_image(file_bytes)
    except ImageProcessingError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid image format: {str(e)}",
        )

    combined_desc = description or ""
    if image.filename:
        combined_desc = f"{combined_desc} {image.filename}".strip()

    try:
        response = recommendation_service.analyze(
            image_input=processed_image,
            description=combined_desc or None,
            mode=mode or "hybrid",
        )
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI diagnostic failure: {str(e)}",
        )


@router.get(
    "/routing/stats",
    summary="Get cumulative execution statistics across hybrid AI tiers",
)
def get_hybrid_routing_stats():
    """Returns telemetry metrics showing how requests were routed across the 3 AI tiers."""
    return {
        "status": "success",
        "routing_metrics": recommendation_service.get_stats(),
    }


@router.get(
    "/categories",
    summary="Get supported problem taxonomy and service categories",
)
def get_service_taxonomy():
    """Returns the predefined taxonomy of service categories and supported problems."""
    return {
        "categories": {
            cat.value: problems for cat, problems in PROBLEM_TAXONOMY.items()
        }
    }


@router.post(
    "/assist",
    response_model=ClarificationResponse,
    status_code=status.HTTP_200_OK,
    summary="Interactive clarification assistant for follow-up questions",
)
async def assist_clarification(payload: ClarificationRequest) -> ClarificationResponse:
    """
    Called when initial image diagnosis has moderate/low confidence or customer answers
    a clarifying question. Uses conversational reasoning to narrow down and resolve problem.
    """
    try:
        response = gemini_analyzer.assist_clarification(payload)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Clarification assistance error: {str(e)}",
        )


@router.post(
    "/cnn/analyze",
    response_model=AnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Local CNN-only inference for rapid on-device/low-latency classification",
)
async def analyze_with_cnn(
    image: UploadFile = File(..., description="Problem image (JPEG, PNG, WEBP)"),
    description: Optional[str] = Form(None, description="Optional customer description"),
    _authorized: bool = Depends(verify_service_auth),
) -> AnalysisResponse:
    """
    Direct endpoint to run the local MobileNetV2 CNN classifier without calling external APIs.
    Returns the standard AnalysisResponse contract with confidence threshold status.
    """
    from app.ml.inference import cnn_inference_service

    if image.content_type and image.content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{image.content_type}'. Please upload JPEG, PNG, or WEBP.",
        )

    file_bytes = await image.read()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded image file is empty.",
        )

    combined_desc = description or ""
    if image.filename:
        combined_desc = f"{combined_desc} {image.filename}".strip()

    try:
        response = cnn_inference_service.predict(file_bytes, description=combined_desc or None)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"CNN inference error: {str(e)}",
        )


@router.post(
    "/langchain/analyze",
    response_model=AnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Direct LangChain reasoning endpoint combining local CNN visual features with customer text",
)
async def analyze_with_langchain(
    image: UploadFile = File(..., description="Problem image (JPEG, PNG, WEBP)"),
    description: Optional[str] = Form(None, description="Customer description to cross-examine"),
    _authorized: bool = Depends(verify_service_auth),
) -> AnalysisResponse:
    """
    Direct endpoint executing LangChain multimodal reasoning and contradiction detection.
    Cross-examines the local CNN prediction against the customer's text description.
    """
    if image.content_type and image.content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{image.content_type}'. Please upload JPEG, PNG, or WEBP.",
        )

    file_bytes = await image.read()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded image file is empty.",
        )

    try:
        processed_image = preprocess_image(file_bytes)
    except ImageProcessingError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid image format: {str(e)}",
        )

    combined_desc = description or ""
    if image.filename:
        combined_desc = f"{combined_desc} {image.filename}".strip()

    try:
        response = recommendation_service.analyze(
            image_input=processed_image,
            description=combined_desc or None,
            mode="langchain",
        )
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LangChain analysis error: {str(e)}",
        )

