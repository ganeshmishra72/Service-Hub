import sys
import io
from pathlib import Path
from unittest.mock import patch, MagicMock
from PIL import Image
import pytest
from fastapi.testclient import TestClient

# UTF-8 stdout configuration for Windows PowerShell
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.main import app
from app.models.schemas import (
    AnalysisResponse,
    PredictionResult,
    ServiceRecommendation,
    ServiceCategory,
    UrgencyLevel,
    AnalysisStatus,
    AlternativePrediction,
)
from app.langchain.output_parser import LangChainDiagnosisOutput
from app.services.recommendation_service import recommendation_service


@pytest.fixture
def dummy_image():
    """Generates an in-memory sample 224x224 RGB image for testing."""
    img = Image.new("RGB", (224, 224), color=(60, 120, 200))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_path_1_high_confidence_cnn_direct(dummy_image):
    """
    Tier 1 Test: High CNN confidence (>= 0.80) should directly route through CNN_DIRECT.
    No external LLM or vision API call should be made.
    """
    mock_cnn_response = AnalysisResponse(
        status=AnalysisStatus.ACCEPTED,
        prediction=PredictionResult(
            category=ServiceCategory.PLUMBING,
            problem="pipe_leak",
            confidence=0.88,
            alternatives=[AlternativePrediction(problem="tap_leak", confidence=0.08)],
        ),
        recommendation=ServiceRecommendation(
            service="PIPE_REPAIR",
            urgency=UrgencyLevel.HIGH,
            estimated_duration_minutes=45,
            skills_required=["pipe_fitting"],
        ),
        explanation="Local CNN detected pipe_leak with 88% confidence.",
        follow_up_question=None,
        action_message="High confidence detection. Ready for service booking.",
        execution_path="CNN_DIRECT",
    )

    with patch("app.services.recommendation_service.cnn_inference_service.predict", return_value=mock_cnn_response):
        with patch("app.services.recommendation_service.langchain_diagnostic_service.analyze_contradiction_and_reconcile") as mock_lc:
            with patch("app.services.recommendation_service.gemini_analyzer.analyze_image") as mock_gemini:
                res = recommendation_service.analyze(dummy_image, description="Water is spraying")

                assert res.execution_path == "CNN_DIRECT"
                assert res.prediction.problem == "pipe_leak"
                assert res.prediction.confidence == 0.88
                assert res.status == AnalysisStatus.ACCEPTED
                mock_lc.assert_not_called()
                mock_gemini.assert_not_called()


def test_path_2_medium_confidence_langchain_assisted(dummy_image):
    """
    Tier 2 Test: Medium CNN confidence (0.50 - 0.79) should trigger LangChain assistance.
    """
    mock_cnn_response = AnalysisResponse(
        status=AnalysisStatus.NEEDS_CONFIRMATION,
        prediction=PredictionResult(
            category=ServiceCategory.ELECTRICAL,
            problem="damaged_socket",
            confidence=0.62,
            alternatives=[AlternativePrediction(problem="burned_socket", confidence=0.25)],
        ),
        recommendation=ServiceRecommendation(
            service="SOCKET_REPLACEMENT",
            urgency=UrgencyLevel.HIGH,
            estimated_duration_minutes=40,
            skills_required=["electrical_wiring"],
        ),
        explanation="Moderate confidence socket detection.",
        follow_up_question="Please confirm details.",
        action_message="Moderate confidence detection.",
        execution_path="CNN_DIRECT",
    )

    mock_lc_output = LangChainDiagnosisOutput(
        resolved_category=ServiceCategory.ELECTRICAL,
        resolved_problem="burned_socket",
        service="EMERGENCY_ELECTRICAL_REPAIR",
        urgency=UrgencyLevel.EMERGENCY,
        problem_explanation="LangChain identified burned socket from spark description.",
        is_contradiction=True,
        contradiction_detail="Customer reported burning smell and sparks.",
        follow_up_questions=["Have you shut off the circuit breaker?"],
        confidence_assessment=0.84,
        suggested_action="DISPATCH_PROVIDER",
    )

    with patch("app.services.recommendation_service.cnn_inference_service.predict", return_value=mock_cnn_response):
        with patch("app.services.recommendation_service.langchain_diagnostic_service.analyze_contradiction_and_reconcile", return_value=mock_lc_output):
            res = recommendation_service.analyze(dummy_image, description="Smelled burning plastic and saw black marks")

            assert res.execution_path == "CNN_LANGCHAIN_ASSISTED"
            assert res.prediction.problem == "burned_socket"
            assert res.prediction.confidence == 0.84
            assert res.recommendation.service == "EMERGENCY_ELECTRICAL_REPAIR"
            assert res.recommendation.urgency == UrgencyLevel.EMERGENCY
            assert "Note: Description prioritized" in res.explanation
            assert res.follow_up_question == "Have you shut off the circuit breaker?"


def test_path_3_low_confidence_gemini_fallback(dummy_image):
    """
    Tier 3 Test: Low CNN confidence (< 0.50) should fall back directly to Gemini Multimodal Vision API.
    """
    mock_cnn_response = AnalysisResponse(
        status=AnalysisStatus.LOW_CONFIDENCE,
        prediction=PredictionResult(
            category=ServiceCategory.OTHER,
            problem="unknown",
            confidence=0.31,
            alternatives=[],
        ),
        recommendation=ServiceRecommendation(
            service="GENERAL_INSPECTION",
            urgency=UrgencyLevel.LOW,
            estimated_duration_minutes=30,
            skills_required=[],
        ),
        explanation="Low confidence.",
        follow_up_question="Please describe.",
        action_message="Please describe.",
        execution_path="CNN_DIRECT",
    )

    mock_gemini_response = AnalysisResponse(
        status=AnalysisStatus.ACCEPTED,
        prediction=PredictionResult(
            category=ServiceCategory.AC,
            problem="dirty_filter",
            confidence=0.91,
            alternatives=[],
        ),
        recommendation=ServiceRecommendation(
            service="AC_FILTER_CLEANING",
            urgency=UrgencyLevel.LOW,
            estimated_duration_minutes=30,
            skills_required=["ac_cleaning"],
        ),
        explanation="Gemini vision identified clogged dust on split AC filter.",
        follow_up_question=None,
        action_message="High confidence detection.",
        execution_path="GEMINI_MULTIMODAL_FALLBACK",
    )

    with patch("app.services.recommendation_service.cnn_inference_service.predict", return_value=mock_cnn_response):
        with patch("app.services.recommendation_service.gemini_analyzer.analyze_image", return_value=mock_gemini_response):
            res = recommendation_service.analyze(dummy_image, description="Air conditioner not blowing cold")

            assert res.execution_path == "GEMINI_MULTIMODAL_FALLBACK"
            assert res.prediction.category == ServiceCategory.AC
            assert res.prediction.problem == "dirty_filter"
            assert res.prediction.confidence == 0.91


def test_api_hybrid_analyze_and_stats(dummy_image):
    """
    Tests end-to-end FastAPI endpoint POST /api/v1/ai/analyze and GET /api/v1/ai/routing/stats.
    """
    client = TestClient(app)

    response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("test.jpg", dummy_image, "image/jpeg")},
        data={"description": "Tap is dripping water constantly"},
    )

    assert response.status_code == 200
    data = response.json()
    assert "request_id" in data
    assert "prediction" in data
    assert "recommendation" in data
    assert "execution_path" in data
    assert data["execution_path"] in [
        "CNN_DIRECT",
        "CNN_LANGCHAIN_ASSISTED",
        "GEMINI_MULTIMODAL_FALLBACK",
        "CNN_DIRECT_FALLBACK",
        "GEMINI_FALLBACK_RECOVERY",
    ]

    # Verify telemetry stats endpoint
    stats_res = client.get("/api/v1/ai/routing/stats")
    assert stats_res.status_code == 200
    stats_data = stats_res.json()
    assert stats_data["status"] == "success"
    assert "routing_metrics" in stats_data
    assert "CNN_DIRECT" in stats_data["routing_metrics"]


if __name__ == "__main__":
    pytest.main(["-v", __file__])
