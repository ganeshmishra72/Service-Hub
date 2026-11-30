import io
import os
import sys
import pytest
from PIL import Image, ImageDraw

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.services.image_service import preprocess_image
from app.services.gemini_service import gemini_analyzer
from app.models.schemas import AnalysisResponse, AnalysisStatus


def create_dummy_problem_image() -> bytes:
    """Generates a sample 600x600 image with visual elements simulating a pipe leak."""
    img = Image.new("RGB", (600, 600), color=(240, 240, 245))
    draw = ImageDraw.Draw(img)

    # Draw simulated pipe
    draw.rectangle([250, 50, 350, 550], fill=(120, 120, 130), outline=(50, 50, 60), width=4)
    # Draw water puddle / drip
    draw.ellipse([270, 350, 330, 420], fill=(70, 150, 240))
    draw.ellipse([220, 500, 380, 540], fill=(90, 170, 255))
    draw.text((60, 60), "Simulated Pipe Leak", fill=(20, 20, 20))

    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


@pytest.fixture
def sample_processed_image() -> Image.Image:
    raw_bytes = create_dummy_problem_image()
    return preprocess_image(raw_bytes, max_size=(512, 512))


def test_preprocessing():
    print("[*] Testing image preprocessing logic...")
    raw_bytes = create_dummy_problem_image()
    processed_img = preprocess_image(raw_bytes, max_size=(512, 512))
    assert processed_img.mode == "RGB", f"Expected RGB mode, got {processed_img.mode}"
    assert processed_img.size[0] <= 512 and processed_img.size[1] <= 512
    print(f"    [PASS] Image processed successfully (Output size: {processed_img.size}).")


@pytest.mark.skipif(not os.getenv("GEMINI_API_KEY"), reason="GEMINI_API_KEY is not configured in .env")
def test_gemini_analysis(sample_processed_image: Image.Image):
    print("[*] Testing multimodal analysis with Gemini...")
    response: AnalysisResponse = gemini_analyzer.analyze_image(
        image=sample_processed_image,
        description="Water leaking from gray vertical pipe",
    )

    assert isinstance(response, AnalysisResponse), "Response is not AnalysisResponse"
    assert response.prediction.category is not None
    assert response.prediction.problem is not None
    assert 0.0 <= response.prediction.confidence <= 1.0
    assert response.status in [
        AnalysisStatus.ACCEPTED,
        AnalysisStatus.NEEDS_CONFIRMATION,
        AnalysisStatus.LOW_CONFIDENCE,
    ]

    print("\n[SUCCESS] Gemini Multimodal Analysis Results:")
    print(f"  - Request ID:     {response.request_id}")
    print(f"  - Category:       {response.prediction.category.value}")
    print(f"  - Detected Issue: {response.prediction.problem}")
    print(f"  - Confidence:     {response.prediction.confidence:.2f}")
    print(f"  - Status:         {response.status.value}")
    print(f"  - Recommended:    {response.recommendation.service}")
    print(f"  - Urgency:        {response.recommendation.urgency.value}")
    print(f"  - Explanation:    {response.explanation}")


if __name__ == "__main__":
    raw_bytes = create_dummy_problem_image()
    img = preprocess_image(raw_bytes, max_size=(512, 512))
    test_preprocessing()
    test_gemini_analysis(img)
    print("\n[SUCCESS] All Module 3 Preprocessing & Multimodal tests passed!")
