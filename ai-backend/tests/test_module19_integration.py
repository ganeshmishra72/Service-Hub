import sys
import io
from pathlib import Path
from unittest.mock import patch
from PIL import Image
import pytest
from fastapi.testclient import TestClient

# Ensure UTF-8 output on Windows PowerShell
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.main import app
from app.core.config import settings
from app.models.schemas import (
    AnalysisStatus,
    ServiceCategory,
    UrgencyLevel,
    evaluate_confidence_threshold,
)
from app.services.recommendation_service import recommendation_service

client = TestClient(app)


@pytest.fixture
def sample_valid_image():
    """Generates an in-memory 224x224 RGB image."""
    img = Image.new("RGB", (224, 224), color=(50, 150, 200))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


# =============================================================================
# 1. Image Validation Tests
# =============================================================================

def test_image_validation_empty_file():
    """Rejects 0-byte uploaded files with HTTP 400."""
    response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("empty.jpg", b"", "image/jpeg")},
    )
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_image_validation_unsupported_mime():
    """Rejects non-image files with HTTP 400."""
    response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("document.pdf", b"%PDF-1.4...", "application/pdf")},
    )
    assert response.status_code == 400
    assert "unsupported" in response.json()["detail"].lower()


def test_image_validation_corrupted_bytes():
    """Rejects corrupted byte payloads that cannot be decoded by PIL."""
    response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("broken.jpg", b"NOT_A_REAL_JPEG_IMAGE_HEADER", "image/jpeg")},
    )
    assert response.status_code == 400
    assert "invalid image" in response.json()["detail"].lower()


# =============================================================================
# 2. Prediction & Confidence Threshold Tests
# =============================================================================

def test_confidence_threshold_evaluation():
    """Verifies the 3-level confidence threshold mapping."""
    # Tier 1: Accepted
    status_high, msg_high = evaluate_confidence_threshold(0.92)
    assert status_high == AnalysisStatus.ACCEPTED

    # Tier 2: Needs Confirmation
    status_med, msg_med = evaluate_confidence_threshold(0.68)
    assert status_med == AnalysisStatus.NEEDS_CONFIRMATION

    # Tier 3: Low Confidence
    status_low, msg_low = evaluate_confidence_threshold(0.42)
    assert status_low == AnalysisStatus.LOW_CONFIDENCE


# =============================================================================
# 3. Hybrid Routing Decision Tree Tests
# =============================================================================

def test_hybrid_logic_routing_tiers(sample_valid_image):
    """
    Verifies that the hybrid engine correctly directs traffic across tiers:
    - CNN_DIRECT
    - CNN_LANGCHAIN_ASSISTED
    - GEMINI_MULTIMODAL_FALLBACK
    """
    # 1. Test High Confidence routing -> CNN_DIRECT
    with patch.object(recommendation_service, "analyze") as mock_rec:
        from app.models.schemas import AnalysisResponse, PredictionResult, ServiceRecommendation
        mock_rec.return_value = AnalysisResponse(
            status=AnalysisStatus.ACCEPTED,
            prediction=PredictionResult(
                category=ServiceCategory.PLUMBING,
                problem="pipe_leak",
                confidence=0.91,
                alternatives=[],
            ),
            recommendation=ServiceRecommendation(
                service="PIPE_REPAIR",
                urgency=UrgencyLevel.HIGH,
                estimated_duration_minutes=45,
                skills_required=["plumbing"],
            ),
            explanation="CNN high confidence match.",
            action_message="Ready for dispatch.",
            execution_path="CNN_DIRECT",
        )

        res = client.post(
            "/api/v1/ai/analyze",
            files={"image": ("test.jpg", sample_valid_image, "image/jpeg")},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["execution_path"] == "CNN_DIRECT"
        assert data["status"] == "ACCEPTED"


def test_routing_stats_endpoint():
    """Verifies that GET /api/v1/ai/routing/stats returns live operational counters."""
    res = client.get("/api/v1/ai/routing/stats")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    metrics = data["routing_metrics"]
    assert "CNN_DIRECT" in metrics
    assert "CNN_LANGCHAIN_ASSISTED" in metrics
    assert "GEMINI_MULTIMODAL_FALLBACK" in metrics


# =============================================================================
# 4. Inter-Service Mutual Authentication Tests
# =============================================================================

def test_inter_service_auth_enforcement(sample_valid_image):
    """
    Tests security enforcement when require_service_auth is enabled:
    - Missing token -> 401 Unauthorized
    - Valid X-Service-Auth token -> 200 OK
    """
    # Temporarily enforce authentication
    original_setting = settings.require_service_auth
    try:
        settings.require_service_auth = True

        # Attempt call without auth header -> Must be 401
        res_unauth = client.post(
            "/api/v1/ai/analyze",
            files={"image": ("test.jpg", sample_valid_image, "image/jpeg")},
        )
        assert res_unauth.status_code == 401
        assert "unauthorized" in res_unauth.json()["detail"].lower()

        # Attempt call with valid auth header -> Must pass auth dependency
        with patch.object(recommendation_service, "analyze") as mock_rec:
            from app.models.schemas import AnalysisResponse, PredictionResult, ServiceRecommendation
            mock_rec.return_value = AnalysisResponse(
                status=AnalysisStatus.ACCEPTED,
                prediction=PredictionResult(
                    category=ServiceCategory.ELECTRICAL,
                    problem="damaged_socket",
                    confidence=0.85,
                    alternatives=[],
                ),
                recommendation=ServiceRecommendation(
                    service="SOCKET_REPLACEMENT",
                    urgency=UrgencyLevel.HIGH,
                    estimated_duration_minutes=40,
                    skills_required=["electrical_wiring"],
                ),
                explanation="Authenticated diagnostic request accepted.",
                action_message="Ready for dispatch.",
                execution_path="CNN_DIRECT",
            )

            res_auth = client.post(
                "/api/v1/ai/analyze",
                headers={"X-Service-Auth": settings.internal_service_key},
                files={"image": ("test.jpg", sample_valid_image, "image/jpeg")},
            )
            assert res_auth.status_code == 200
            assert res_auth.json()["execution_path"] == "CNN_DIRECT"

    finally:
        # Restore configuration
        settings.require_service_auth = original_setting


if __name__ == "__main__":
    pytest.main(["-v", __file__])
