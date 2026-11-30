import io
import os
import sys
from PIL import Image, ImageDraw

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from fastapi.testclient import TestClient
from app.main import app
from app.ml.inference import cnn_inference_service
from app.models.schemas import AnalysisResponse, ServiceCategory, AnalysisStatus

client = TestClient(app)


def generate_test_image() -> bytes:
    """Generates a sample in-memory test image."""
    img = Image.new("RGB", (300, 300), color=(235, 240, 250))
    draw = ImageDraw.Draw(img)
    draw.rectangle([60, 60, 240, 240], fill=(70, 130, 180), outline=(20, 20, 20), width=4)
    draw.ellipse([100, 180, 200, 230], fill=(50, 180, 255))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_cnn_service_direct_inference():
    print("[*] Testing cnn_inference_service.predict() directly...")
    image_bytes = generate_test_image()
    response = cnn_inference_service.predict(image_bytes, description="Testing pipe leak")

    assert isinstance(response, AnalysisResponse), "Did not return AnalysisResponse"
    assert response.prediction.category in list(ServiceCategory)
    assert 0.0 <= response.prediction.confidence <= 1.0
    assert response.status in [
        AnalysisStatus.ACCEPTED,
        AnalysisStatus.NEEDS_CONFIRMATION,
        AnalysisStatus.LOW_CONFIDENCE,
    ]
    assert len(response.prediction.alternatives) <= 3

    # Check alternatives ordering
    alt_confs = [alt.confidence for alt in response.prediction.alternatives]
    assert alt_confs == sorted(alt_confs, reverse=True), "Alternatives not sorted by confidence descending"

    print(f"    [PASS] Classified problem: {response.prediction.problem} ({response.prediction.confidence*100:.1f}%)")
    print(f"    [PASS] Category:           {response.prediction.category.value}")
    print(f"    [PASS] Threshold Status:   {response.status.value}")
    print(f"    [PASS] Service Action:     {response.recommendation.service}")


def test_cnn_api_endpoint():
    print("[*] Testing POST /api/v1/ai/cnn/analyze endpoint...")
    image_bytes = generate_test_image()
    http_res = client.post(
        "/api/v1/ai/cnn/analyze",
        files={"image": ("test_pipe.jpg", image_bytes, "image/jpeg")},
        data={"description": "Pipe leaking water"},
    )

    assert http_res.status_code == 200, f"HTTP error {http_res.status_code}: {http_res.text}"
    data = http_res.json()

    assert "request_id" in data
    assert "prediction" in data
    assert "recommendation" in data
    assert "status" in data
    print(f"    [PASS] HTTP endpoint responded 200 OK.")
    print(f"    [PASS] Request ID: {data['request_id']}")
    print(f"    [PASS] Recommendation: {data['recommendation']['service']} ({data['recommendation']['urgency']})")


if __name__ == "__main__":
    try:
        test_cnn_service_direct_inference()
        test_cnn_api_endpoint()
        print("\n[SUCCESS] All Module 16 Local CNN Inference tests passed!")
    except Exception as e:
        print(f"\n[ERROR] Module 16 test failed: {e}")
        sys.exit(1)
