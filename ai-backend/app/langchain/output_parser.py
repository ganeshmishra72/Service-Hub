from typing import List, Optional
from pydantic import BaseModel, Field
from app.models.schemas import ServiceCategory, UrgencyLevel


class LangChainDiagnosisOutput(BaseModel):
    """
    Structured Pydantic output schema enforced on Gemini via LangChain.
    """
    resolved_category: ServiceCategory = Field(
        ...,
        description="The reconciled service category: PLUMBING, ELECTRICAL, AC, CARPENTRY, CLEANING, or OTHER",
    )
    resolved_problem: str = Field(
        ...,
        description="Specific problem class determined after reconciling image and customer description",
    )
    service: str = Field(
        ...,
        description="Specific recommended service action (e.g. PIPE_REPAIR, FAUCET_REPLACEMENT, SOCKET_REPAIR)",
    )
    urgency: UrgencyLevel = Field(
        ...,
        description="Assessed urgency level: LOW, MEDIUM, HIGH, or EMERGENCY",
    )
    problem_explanation: str = Field(
        ...,
        description="Clear, professional explanation of the problem for customer and service technician",
    )
    is_contradiction: bool = Field(
        ...,
        description="True if customer text contradicts the visual image diagnosis, False if they agree or complement",
    )
    contradiction_detail: Optional[str] = Field(
        default=None,
        description="Explanation of the discrepancy between image classification and customer description",
    )
    follow_up_questions: List[str] = Field(
        default_factory=list,
        description="Specific targeted clarifying questions if contradiction exists or more details needed",
    )
    confidence_assessment: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Reconciled confidence score from 0.0 to 1.0 after joint multimodal text-image analysis",
    )
    suggested_action: str = Field(
        ...,
        description="Action suggestion: 'DISPATCH_PROVIDER' | 'ASK_USER_CONFIRMATION' | 'MANUAL_DISPATCH_REVIEW'",
    )
