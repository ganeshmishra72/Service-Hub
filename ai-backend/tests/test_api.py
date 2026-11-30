import io
import os
import sys
from PIL import Image, ImageDraw

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_sample_image() -> bytes:
    """Generates an in-memory JPEG image simulating an electrical socket."""
    img = Image.new("RGB", (300, 300), color=(230, 230, 230))
    draw = ImageDraw.Draw(img)
    draw.rectangle([100, 80, 200, 220], fill=(255, 255, 255), outline=(0, 0, 0), width=3)
    draw.rectangle([125, 120, 140, 160], fill=(0, 0, 0))
    draw.rectangle([160, 120, 175, 160], fill=(0, 0, 0))
    draw.text((20, 20), "Burned Socket", fill=(200, 0, 0))

    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_health_endpoint():
    print("[*] Testing GET /health ...")
    response = client.get("/health")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    data = response.json()
    assert data["status"] == "ok"
    print(f"    [PASS] Health check returned: {data}")


def test_categories_endpoint():
    print("[*] Testing GET /api/v1/ai/categories ...")
    response = client.get("/api/v1/ai/categories")
    assert response.status_code == 200
    data = response.json()
    assert "categories" in data
    assert "PLUMBING" in data["categories"]
    assert "ELECTRICAL" in data["categories"]
    print(f"    [PASS] Found {len(data['categories'])} categories in taxonomy.")


def test_invalid_upload():
    print("[*] Testing validation: invalid file type rejection ...")
    response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("document.txt", b"plain text", "text/plain")},
    )
    assert response.status_code == 400
    print("    [PASS] Correctly rejected text/plain with HTTP 400.")


def test_analyze_endpoint():
    print("[*] Testing POST /api/v1/ai/analyze with sample image ...")
    image_bytes = create_sample_image()
    response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("socket.jpg", image_bytes, "image/jpeg")},
        data={"description": "Smell of burning from wall socket"},
    )
    assert response.status_code == 200, f"Analyze failed with {response.status_code}: {response.text}"
    result = response.json()
    assert "request_id" in result
    assert "prediction" in result
    assert "recommendation" in result
    assert "status" in result
    print("    [PASS] Successfully analyzed image via HTTP endpoint.")
    print(f"    - Problem:    {result['prediction']['problem']}")
    print(f"    - Category:   {result['prediction']['category']}")
    print(f"    - Confidence: {result['prediction']['confidence']}")
    print(f"    - Urgency:    {result['recommendation']['urgency']}")


if __name__ == "__main__":
    try:
        test_health_endpoint()
        test_categories_endpoint()
        test_invalid_upload()
        test_analyze_endpoint()
        print("\n[SUCCESS] All Module 4 FastAPI endpoints tested and verified!")
    except Exception as e:
        print(f"\n[ERROR] Module 4 test failed: {e}")
        sys.exit(1)
