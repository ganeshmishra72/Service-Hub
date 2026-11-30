import io
import os
import sys
import json
from dataclasses import dataclass
from typing import List, Optional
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


# --- Simulating Java Domain Models ---
@dataclass
class JavaBookingOrder:
    order_id: str
    customer_id: str
    ai_request_id: str
    category: str
    problem: str
    urgency: str
    confidence: float
    matched_provider_skills: List[str]
    booking_status: str


def generate_test_image(problem_name: str) -> bytes:
    """Creates a sample diagnostic image."""
    img = Image.new("RGB", (350, 350), color=(220, 225, 230))
    draw = ImageDraw.Draw(img)
    draw.rectangle([120, 50, 230, 300], fill=(100, 100, 110), outline=(40, 40, 50), width=3)
    draw.ellipse([140, 200, 210, 270], fill=(60, 140, 230))
    draw.text((30, 20), f"Problem: {problem_name}", fill=(10, 10, 10))

    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def simulate_java_booking_flow():
    print("==================================================================")
    print("  SIMULATING JAVA BOOKING SERVICE -> PYTHON AI MICROSERVICE FLOW  ")
    print("==================================================================")

    # Step 1: Java service receives customer upload and forwards to Python AI service
    print("\n[Step 1] Java Service calling POST /api/v1/ai/analyze ...")
    image_bytes = generate_test_image("Leaking Sink Joint")

    ai_response = client.post(
        "/api/v1/ai/analyze",
        files={"image": ("customer_photo.jpg", image_bytes, "image/jpeg")},
        data={"description": "Pipe is leaking water under kitchen sink continuously"},
    )

    assert ai_response.status_code == 200, f"AI analyze failed: {ai_response.text}"
    data = ai_response.json()

    print(f"  -> HTTP 200 Received.")
    print(f"  -> Request ID:   {data['request_id']}")
    print(f"  -> Category:     {data['prediction']['category']}")
    print(f"  -> Problem:      {data['prediction']['problem']}")
    print(f"  -> Confidence:   {data['prediction']['confidence']}")
    print(f"  -> Status:       {data['status']}")
    print(f"  -> Recommended:  {data['recommendation']['service']}")
    print(f"  -> Urgency:      {data['recommendation']['urgency']}")

    # Step 2: Java Service maps AI response into Booking Order
    print("\n[Step 2] Java Service mapping payload into Booking Order ...")
    booking = JavaBookingOrder(
        order_id="BK-98421",
        customer_id="CUST-402",
        ai_request_id=data["request_id"],
        category=data["prediction"]["category"],
        problem=data["prediction"]["problem"],
        urgency=data["recommendation"]["urgency"],
        confidence=data["prediction"]["confidence"],
        matched_provider_skills=data["recommendation"]["skills_required"],
        booking_status="READY_FOR_PROVIDER_DISPATCH" if data["status"] == "ACCEPTED" else "PENDING_CONFIRMATION"
    )

    print(f"  -> Booking Created: {booking.order_id}")
    print(f"  -> Provider Skills Filter: {booking.matched_provider_skills}")
    print(f"  -> Dispatch Status: {booking.booking_status}")

    # Step 3: Test Interactive Clarification (/api/v1/ai/assist)
    print("\n[Step 3] Testing Interactive Clarification endpoint (POST /api/v1/ai/assist) ...")
    clarify_res = client.post(
        "/api/v1/ai/assist",
        json={
            "request_id": data["request_id"],
            "category": data["prediction"]["category"],
            "previous_problem": data["prediction"]["problem"],
            "customer_message": "Yes, water is dripping heavily from the PVC pipe connector joint.",
            "history": [
                {"role": "assistant", "content": data["explanation"]}
            ]
        }
    )

    assert clarify_res.status_code == 200, f"Clarify failed: {clarify_res.text}"
    clarify_data = clarify_res.json()

    print(f"  -> Clarification Reply: {clarify_data['reply_message']}")
    print(f"  -> Resolved Status:     {clarify_data['is_resolved']}")
    print(f"  -> Next Action:         {clarify_data['next_action']}")

    print("\n[SUCCESS] End-to-end Java Integration Contract and Flow Verified!")


if __name__ == "__main__":
    try:
        simulate_java_booking_flow()
    except Exception as e:
        print(f"\n[ERROR] Simulation failed: {e}")
        sys.exit(1)
