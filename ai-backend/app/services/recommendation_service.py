import io
import logging
from typing import Optional, Union, Dict
from pathlib import Path
from PIL import Image

from app.ml.inference import cnn_inference_service
from app.services.gemini_service import gemini_analyzer
from app.langchain.chains import langchain_diagnostic_service
from app.models.schemas import (
    AnalysisResponse,
    PredictionResult,
    ServiceRecommendation,
    ServiceCategory,
    UrgencyLevel,
    evaluate_confidence_threshold,
)

logger = logging.getLogger(__name__)


class RecommendationService:
    """
    Hybrid Intelligent Recommendation Engine.

    Dynamic Routing:
    - mode="cnn": Direct local MobileNetV2 CNN inference (sub-30ms, $0 cost)
    - mode="langchain": CNN feature extraction + LangChain LLM contradiction & structured reasoning
    - mode="gemini": Direct Google Gemini Multimodal Vision API fallback
    - mode="hybrid" (default):
        * CNN confidence >= 0.80 -> CNN_DIRECT
        * 0.50 <= CNN confidence < 0.80 -> CNN_LANGCHAIN_ASSISTED
        * CNN confidence < 0.50 -> GEMINI_MULTIMODAL_FALLBACK
    """

    HIGH_CONFIDENCE_THRESHOLD = 0.80
    MEDIUM_CONFIDENCE_THRESHOLD = 0.50

    def __init__(self):
        self.stats: Dict[str, int] = {
            "CNN_DIRECT": 0,
            "CNN_LANGCHAIN_ASSISTED": 0,
            "GEMINI_MULTIMODAL_FALLBACK": 0,
            "FALLBACK_RECOVERY": 0,
        }

    def analyze(
        self,
        image_input: Union[bytes, str, Path, Image.Image],
        description: Optional[str] = None,
        mode: str = "hybrid",
    ) -> AnalysisResponse:
        mode = (mode or "hybrid").lower().strip()

        # Step 1: Run local CNN inference
        cnn_response = cnn_inference_service.predict(
            image_input,
            description=description,
        )

        cnn_conf = float(cnn_response.prediction.confidence)
        cnn_category = cnn_response.prediction.category.value
        cnn_problem = cnn_response.prediction.problem
        req_id = cnn_response.request_id

        logger.info(
            f"[AI Router {req_id}] Mode: {mode} | CNN result: "
            f"category={cnn_category}, problem={cnn_problem}, confidence={cnn_conf:.3f}"
        )

        # ------------------------------------------------------------
        # EXPLICIT OVERRIDES
        # ------------------------------------------------------------
        if mode == "cnn":
            execution_path = "CNN_DIRECT"
            self.stats[execution_path] = self.stats.get(execution_path, 0) + 1
            cnn_response.execution_path = execution_path
            return cnn_response

        elif mode == "gemini":
            return self._run_gemini_fallback(image_input, description, req_id, cnn_response)

        elif mode == "langchain":
            return self._run_langchain_assistance(
                cnn_response, cnn_category, cnn_problem, cnn_conf, description, req_id
            )

        # ------------------------------------------------------------
        # HYBRID ROUTING (DEFAULT)
        # ------------------------------------------------------------
        # PATH 1: High confidence CNN (>= 0.80)
        if cnn_conf >= self.HIGH_CONFIDENCE_THRESHOLD:
            execution_path = "CNN_DIRECT"
            self.stats[execution_path] = self.stats.get(execution_path, 0) + 1
            logger.info(f"[AI Router {req_id}] CNN_DIRECT selected (confidence={cnn_conf:.3f} >= 0.80)")
            cnn_response.execution_path = execution_path
            return cnn_response

        # PATH 2: Medium confidence CNN (0.50 <= conf < 0.80)
        elif cnn_conf >= self.MEDIUM_CONFIDENCE_THRESHOLD:
            return self._run_langchain_assistance(
                cnn_response, cnn_category, cnn_problem, cnn_conf, description, req_id
            )

        # PATH 3: Low confidence CNN (< 0.50)
        else:
            return self._run_gemini_fallback(image_input, description, req_id, cnn_response)

    def _run_langchain_assistance(
        self,
        cnn_response: AnalysisResponse,
        cnn_category: str,
        cnn_problem: str,
        cnn_conf: float,
        description: Optional[str],
        req_id: str,
    ) -> AnalysisResponse:
        execution_path = "CNN_LANGCHAIN_ASSISTED"
        self.stats[execution_path] = self.stats.get(execution_path, 0) + 1
        logger.info(f"[AI Router {req_id}] CNN_LANGCHAIN_ASSISTED selected (confidence={cnn_conf:.3f})")

        try:
            alternatives = [
                {
                    "problem": alt.problem,
                    "confidence": alt.confidence,
                }
                for alt in cnn_response.prediction.alternatives
            ]

            langchain_output = langchain_diagnostic_service.analyze_contradiction_and_reconcile(
                predicted_category=cnn_category,
                predicted_problem=cnn_problem,
                cnn_confidence=cnn_conf,
                customer_description=description,
                alternatives=alternatives,
            )

            # Resolve category
            if isinstance(langchain_output.resolved_category, ServiceCategory):
                resolved_category = langchain_output.resolved_category
            else:
                resolved_category = ServiceCategory[str(langchain_output.resolved_category).upper()]

            # Resolve urgency
            if isinstance(langchain_output.urgency, UrgencyLevel):
                resolved_urgency = langchain_output.urgency
            else:
                resolved_urgency = UrgencyLevel[str(langchain_output.urgency).upper()]

            confidence = float(langchain_output.confidence_assessment)
            status_value, action_message = evaluate_confidence_threshold(confidence)

            # Explanation
            explanation = langchain_output.problem_explanation
            if langchain_output.is_contradiction and langchain_output.contradiction_detail:
                explanation = f"{explanation} (Note: Description prioritized: {langchain_output.contradiction_detail})"

            follow_up = (
                langchain_output.follow_up_questions[0]
                if langchain_output.follow_up_questions
                else cnn_response.follow_up_question
            )

            return AnalysisResponse(
                request_id=req_id,
                timestamp=cnn_response.timestamp,
                status=status_value,
                prediction=PredictionResult(
                    category=resolved_category,
                    problem=langchain_output.resolved_problem,
                    confidence=round(confidence, 3),
                    alternatives=cnn_response.prediction.alternatives,
                ),
                recommendation=ServiceRecommendation(
                    service=langchain_output.service,
                    urgency=resolved_urgency,
                    estimated_duration_minutes=45,
                    skills_required=[f"{resolved_category.value.lower()}_repair"],
                ),
                explanation=explanation,
                follow_up_question=follow_up,
                action_message=action_message,
                execution_path=execution_path,
            )

        except Exception as error:
            logger.exception(f"[AI Router {req_id}] LangChain failed: {error}")
            self.stats["FALLBACK_RECOVERY"] = self.stats.get("FALLBACK_RECOVERY", 0) + 1
            cnn_response.execution_path = "CNN_LANGCHAIN_ASSISTED_FALLBACK"
            return cnn_response

    def _run_gemini_fallback(
        self,
        image_input: Union[bytes, str, Path, Image.Image],
        description: Optional[str],
        req_id: str,
        cnn_response: AnalysisResponse,
    ) -> AnalysisResponse:
        execution_path = "GEMINI_MULTIMODAL_FALLBACK"
        self.stats[execution_path] = self.stats.get(execution_path, 0) + 1
        logger.info(f"[AI Router {req_id}] GEMINI_MULTIMODAL_FALLBACK selected")

        try:
            if isinstance(image_input, Image.Image):
                pil_image = image_input.convert("RGB")
            elif isinstance(image_input, bytes):
                pil_image = Image.open(io.BytesIO(image_input)).convert("RGB")
            else:
                pil_image = Image.open(str(image_input)).convert("RGB")

            gemini_response = gemini_analyzer.analyze_image(
                image=pil_image,
                description=description,
            )
            gemini_response.request_id = req_id
            gemini_response.execution_path = execution_path
            return gemini_response

        except Exception as error:
            logger.exception(f"[AI Router {req_id}] Gemini fallback failed: {error}")
            self.stats["FALLBACK_RECOVERY"] = self.stats.get("FALLBACK_RECOVERY", 0) + 1
            cnn_response.execution_path = "GEMINI_FALLBACK_RECOVERY"
            return cnn_response

    def get_stats(self) -> Dict[str, int]:
        return dict(self.stats)


recommendation_service = RecommendationService()