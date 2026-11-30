import json
import logging
from typing import Optional
from PIL import Image

from google import genai
from google.genai import types
from google.genai.errors import ServerError

from app.core.config import settings
from app.models.schemas import (
    AnalysisResponse,
    PredictionResult,
    AlternativePrediction,
    ServiceRecommendation,
    ServiceCategory,
    UrgencyLevel,
    PROBLEM_TAXONOMY,
    evaluate_confidence_threshold,
)

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """
You are an expert home repair diagnostics AI microservice for the 'Service HUB' platform.
Analyze the user's uploaded image and optional problem description.

Supported Service Categories and specific problems:
- PLUMBING: pipe_leak, tap_leak, broken_pipe, blocked_drain
- ELECTRICAL: damaged_switch, damaged_socket, exposed_wire, broken_fan, broken_light
- AC: dirty_filter, water_leak, ice_formation, damaged_ac_unit
- CARPENTRY: broken_door, broken_chair, cabinet_damage, furniture_damage
- CLEANING: dirty_floor, dirty_sofa, dirty_bathroom, stained_wall
- OTHER: any problem not falling under these categories

Output must be a valid JSON object with the following fields:
{
  "category": "PLUMBING" | "ELECTRICAL" | "AC" | "CARPENTRY" | "CLEANING" | "OTHER",
  "problem": "<specific_problem_class>",
  "confidence": <float between 0.0 and 1.0>,
  "alternatives": [
    { "problem": "<alternative_problem_class>", "confidence": <float> }
  ],
  "service": "<recommended_service_action_e.g._PIPE_REPAIR>",
  "urgency": "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY",
  "estimated_duration_minutes": <integer_e.g._45>,
  "skills_required": ["<skill1>", "<skill2>"],
  "explanation": "<concise factual diagnosis explaining what was observed>",
  "follow_up_question": "<question to ask customer if image is ambiguous or confidence < 0.80, else null>"
}
Be realistic with your confidence rating. If the image is not related to home repair or very blurry, assign low confidence (< 0.50).
"""


class GeminiAnalyzerService:
    def __init__(self):
        self.api_key = settings.gemini_api_key
        self.primary_model = settings.gemini_model or "gemini-3.1-flash-lite"
        self.fallback_model = "gemini-3.1-flash-lite"
        self._client: Optional[genai.Client] = None

    @property
    def client(self) -> genai.Client:
        if self._client is None:
            if not self.api_key:
                raise ValueError("GEMINI_API_KEY is not configured in settings or .env")
            self._client = genai.Client(api_key=self.api_key)
        return self._client

    def _call_gemini_model(self, model_name: str, contents: list) -> str:
        """Invokes Gemini generate_content with JSON response enforcement."""
        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            temperature=0.1,
        )
        response = self.client.models.generate_content(
            model=model_name,
            contents=contents,
            config=config,
        )
        return response.text

    def analyze_image(
        self,
        image: Image.Image,
        description: Optional[str] = None,
    ) -> AnalysisResponse:
        """
        Runs multimodal diagnostic analysis on preprocessed image and description.
        """
        user_prompt = "Examine this problem image."
        if description and description.strip():
            user_prompt += f" Customer description: '{description.strip()}'"

        contents = [image, user_prompt]

        # Call model with automatic fallback if primary model is unavailable (e.g. 503)
        try:
            raw_text = self._call_gemini_model(self.primary_model, contents)
        except ServerError:
            logger.warning(
                f"Primary model {self.primary_model} busy. Retrying with fallback {self.fallback_model}..."
            )
            raw_text = self._call_gemini_model(self.fallback_model, contents)

        # Parse JSON output
        try:
            parsed = json.loads(raw_text.strip())
        except Exception as e:
            logger.error(f"Failed to parse Gemini output as JSON: {raw_text}")
            raise ValueError(f"Invalid JSON returned by Gemini: {e}")

        # Extract & validate fields
        cat_str = parsed.get("category", "OTHER").upper()
        category = ServiceCategory[cat_str] if cat_str in ServiceCategory.__members__ else ServiceCategory.OTHER

        problem = parsed.get("problem", "unspecified_issue")
        confidence = float(parsed.get("confidence", 0.50))
        confidence = max(0.0, min(1.0, confidence))  # Clamp between 0.0 and 1.0

        alternatives = [
            AlternativePrediction(
                problem=alt.get("problem", "unknown"),
                confidence=max(0.0, min(1.0, float(alt.get("confidence", 0.0)))),
            )
            for alt in parsed.get("alternatives", [])
        ]

        urgency_str = parsed.get("urgency", "MEDIUM").upper()
        urgency = UrgencyLevel[urgency_str] if urgency_str in UrgencyLevel.__members__ else UrgencyLevel.MEDIUM

        recommendation = ServiceRecommendation(
            service=parsed.get("service", f"{category.value}_ASSISTANCE"),
            urgency=urgency,
            estimated_duration_minutes=parsed.get("estimated_duration_minutes", 60),
            skills_required=parsed.get("skills_required", [f"{category.value.lower()}_repair"]),
        )

        status, action_message = evaluate_confidence_threshold(confidence)

        explanation = parsed.get(
            "explanation", "Image analyzed by Service HUB diagnostic system."
        )
        follow_up_question = parsed.get("follow_up_question")

        # If confidence is low and no follow-up question provided, add a default one
        if status != "ACCEPTED" and not follow_up_question:
            follow_up_question = "Could you please provide more details about the issue you are experiencing?"

        return AnalysisResponse(
            status=status,
            prediction=PredictionResult(
                category=category,
                problem=problem,
                confidence=round(confidence, 2),
                alternatives=alternatives,
            ),
            recommendation=recommendation,
            explanation=explanation,
            follow_up_question=follow_up_question,
            action_message=action_message,
            execution_path="GEMINI_MULTIMODAL_FALLBACK",
        )

    def assist_clarification(self, req: "ClarificationRequest") -> "ClarificationResponse":
        """
        Interactive clarification reasoning when initial image confidence is low or needs user details.
        """
        from app.models.schemas import ClarificationResponse

        history_text = "\n".join(
            [f"{msg.role.upper()}: {msg.content}" for msg in req.history]
        )
        prompt = f"""
Current Diagnostic Context:
- Suspected Category: {req.category.value if req.category else 'Unknown'}
- Suspected Problem: {req.previous_problem or 'Unknown'}

Conversation History:
{history_text if history_text else 'None'}

Customer Clarification Message:
"{req.customer_message}"

Based on the customer's clarification and the taxonomy:
1. Determine if the home repair issue is now clearly identified with high confidence (>= 0.80).
2. If yes, set "is_resolved": true, "next_action": "READY_TO_BOOK". Provide updated category, problem, recommended service action, urgency, and duration.
3. If still ambiguous, set "is_resolved": false, "next_action": "NEEDS_MORE_INFO", and formulate a polite follow-up question in "reply_message".

Output strictly as a JSON object:
{{
  "reply_message": "<assistant message explaining resolution or asking next question>",
  "is_resolved": true or false,
  "category": "PLUMBING" | "ELECTRICAL" | "AC" | "CARPENTRY" | "CLEANING" | "OTHER",
  "problem": "<specific_problem_class>",
  "confidence": <float between 0.0 and 1.0>,
  "service": "<recommended_service_action>",
  "urgency": "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY",
  "estimated_duration_minutes": <int>,
  "skills_required": ["<skill1>"],
  "next_action": "READY_TO_BOOK" | "NEEDS_MORE_INFO"
}}
"""
        contents = [prompt]
        try:
            raw_text = self._call_gemini_model(self.primary_model, contents)
        except ServerError:
            raw_text = self._call_gemini_model(self.fallback_model, contents)

        try:
            parsed = json.loads(raw_text.strip())
        except Exception as e:
            logger.error(f"Failed to parse clarification JSON: {raw_text}")
            raise ValueError(f"Invalid JSON returned by Gemini: {e}")

        is_resolved = bool(parsed.get("is_resolved", False))
        reply_message = parsed.get(
            "reply_message", "Thank you for clarifying. We have updated your diagnostic report."
        )
        next_action = parsed.get(
            "next_action", "READY_TO_BOOK" if is_resolved else "NEEDS_MORE_INFO"
        )

        updated_pred = None
        updated_recom = None

        if is_resolved or parsed.get("confidence", 0) >= 0.70:
            cat_str = parsed.get("category", "OTHER").upper()
            category = (
                ServiceCategory[cat_str]
                if cat_str in ServiceCategory.__members__
                else ServiceCategory.OTHER
            )
            urgency_str = parsed.get("urgency", "MEDIUM").upper()
            urgency = (
                UrgencyLevel[urgency_str]
                if urgency_str in UrgencyLevel.__members__
                else UrgencyLevel.MEDIUM
            )

            updated_pred = PredictionResult(
                category=category,
                problem=parsed.get("problem", "unspecified_issue"),
                confidence=round(float(parsed.get("confidence", 0.85)), 2),
                alternatives=[],
            )
            updated_recom = ServiceRecommendation(
                service=parsed.get("service", f"{category.value}_ASSISTANCE"),
                urgency=urgency,
                estimated_duration_minutes=parsed.get("estimated_duration_minutes", 45),
                skills_required=parsed.get("skills_required", [f"{category.value.lower()}_repair"]),
            )

        return ClarificationResponse(
            request_id=req.request_id,
            reply_message=reply_message,
            is_resolved=is_resolved,
            updated_prediction=updated_pred,
            updated_recommendation=updated_recom,
            next_action=next_action,
        )


gemini_analyzer = GeminiAnalyzerService()
