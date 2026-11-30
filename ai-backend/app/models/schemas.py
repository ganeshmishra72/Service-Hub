from enum import Enum
from typing import List, Optional
from datetime import datetime, timezone
import uuid
from pydantic import BaseModel, Field


class ServiceCategory(str, Enum):
    PLUMBING = "PLUMBING"
    ELECTRICAL = "ELECTRICAL"
    AC = "AC"
    CARPENTRY = "CARPENTRY"
    CLEANING = "CLEANING"
    OTHER = "OTHER"


class UrgencyLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    EMERGENCY = "EMERGENCY"


class AnalysisStatus(str, Enum):
    ACCEPTED = "ACCEPTED"                      # Confidence >= 0.80
    NEEDS_CONFIRMATION = "NEEDS_CONFIRMATION"  # 0.50 <= Confidence < 0.80
    LOW_CONFIDENCE = "LOW_CONFIDENCE"          # Confidence < 0.50


# Standard taxonomy of supported problem classes
PROBLEM_TAXONOMY = {
    ServiceCategory.PLUMBING: [
        "pipe_leak",
        "tap_leak",
        "broken_pipe",
        "blocked_drain",
    ],
    ServiceCategory.ELECTRICAL: [
        "damaged_switch",
        "damaged_socket",
        "exposed_wire",
        "broken_fan",
        "broken_light",
    ],
    ServiceCategory.AC: [
        "dirty_filter",
        "water_leak",
        "ice_formation",
        "damaged_ac_unit",
    ],
    ServiceCategory.CARPENTRY: [
        "broken_door",
        "broken_chair",
        "cabinet_damage",
        "furniture_damage",
    ],
    ServiceCategory.CLEANING: [
        "dirty_floor",
        "dirty_sofa",
        "dirty_bathroom",
        "stained_wall",
    ],
}


class AlternativePrediction(BaseModel):
    problem: str = Field(..., description="Alternative predicted problem class")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score between 0.0 and 1.0")


class PredictionResult(BaseModel):
    category: ServiceCategory = Field(..., description="High-level service category")
    problem: str = Field(..., description="Specific detected problem type")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Primary confidence score")
    alternatives: List[AlternativePrediction] = Field(
        default_factory=list,
        description="Top alternative predictions with confidence scores",
    )


class ServiceRecommendation(BaseModel):
    service: str = Field(..., description="Recommended service action (e.g., PIPE_REPAIR)")
    urgency: UrgencyLevel = Field(default=UrgencyLevel.MEDIUM, description="Urgency rating")
    estimated_duration_minutes: Optional[int] = Field(
        default=60, description="Estimated time in minutes to complete"
    )
    skills_required: List[str] = Field(
        default_factory=list,
        description="Skills provider needs to possess",
    )


class AnalysisResponse(BaseModel):
    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()), description="Unique tracking UUID")
    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc), description="UTC timestamp of analysis"
    )
    status: AnalysisStatus = Field(..., description="ACCEPTED, NEEDS_CONFIRMATION, or LOW_CONFIDENCE")
    prediction: PredictionResult = Field(..., description="Detection result from Gemini model")
    recommendation: ServiceRecommendation = Field(..., description="Service assignment details")
    explanation: str = Field(..., description="Customer-facing explanation of the issue")
    follow_up_question: Optional[str] = Field(
        default=None,
        description="Clarifying question if status is NEEDS_CONFIRMATION or LOW_CONFIDENCE",
    )
    action_message: str = Field(..., description="Instructions for booking service or user")
    execution_path: Optional[str] = Field(
        default="UNKNOWN",
        description="Diagnostic execution path: CNN_DIRECT, CNN_LANGCHAIN_ASSISTED, or GEMINI_MULTIMODAL_FALLBACK",
    )


def evaluate_confidence_threshold(confidence: float) -> tuple[AnalysisStatus, str]:
    """
    Evaluates confidence score against project threshold guidelines:
    - >= 0.80: Accept prediction (Dispatch ready)
    - 0.50 - 0.79: Ask user for description/confirmation
    - < 0.50: Not confident. Prompt user to describe.
    """
    if confidence >= 0.80:
        return (
            AnalysisStatus.ACCEPTED,
            "High confidence detection. Ready for service booking and provider matching.",
        )
    elif confidence >= 0.50:
        return (
            AnalysisStatus.NEEDS_CONFIRMATION,
            "Moderate confidence detection. Please confirm details or provide a short description.",
        )
    else:
        return (
            AnalysisStatus.LOW_CONFIDENCE,
            "I'm not confident with this image alone. Please describe the problem to help us diagnose.",
        )


class ChatMessage(BaseModel):
    role: str = Field(..., description="'user' or 'assistant'")
    content: str = Field(..., description="Message content")


class ClarificationRequest(BaseModel):
    request_id: str = Field(..., description="Original request ID from /analyze")
    category: Optional[ServiceCategory] = Field(default=None, description="Current suspected category")
    previous_problem: Optional[str] = Field(default=None, description="Previous suspected problem")
    customer_message: str = Field(..., description="Customer clarification response")
    history: List[ChatMessage] = Field(default_factory=list, description="Conversation history")


class ClarificationResponse(BaseModel):
    request_id: str = Field(..., description="Tracking UUID")
    reply_message: str = Field(..., description="Assistant response explaining resolution or asking details")
    is_resolved: bool = Field(..., description="True if problem is now confidently identified")
    updated_prediction: Optional[PredictionResult] = None
    updated_recommendation: Optional[ServiceRecommendation] = None
    next_action: str = Field(..., description="'READY_TO_BOOK' or 'NEEDS_MORE_INFO'")
