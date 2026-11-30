import os
import sys

# Ensure repository root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.models.schemas import (
    ServiceCategory,
    UrgencyLevel,
    AnalysisStatus,
    AlternativePrediction,
    PredictionResult,
    ServiceRecommendation,
    AnalysisResponse,
    evaluate_confidence_threshold,
)


def test_confidence_thresholds():
    print("[*] Testing confidence threshold logic...")
    status, msg = evaluate_confidence_threshold(0.92)
    assert status == AnalysisStatus.ACCEPTED, f"Expected ACCEPTED, got {status}"

    status, msg = evaluate_confidence_threshold(0.65)
    assert status == AnalysisStatus.NEEDS_CONFIRMATION, f"Expected NEEDS_CONFIRMATION, got {status}"

    status, msg = evaluate_confidence_threshold(0.35)
    assert status == AnalysisStatus.LOW_CONFIDENCE, f"Expected LOW_CONFIDENCE, got {status}"
    print("    [PASS] Threshold evaluation logic verified.")


def test_schema_serialization():
    print("[*] Testing AnalysisResponse serialization (Java Contract)...")
    response_payload = AnalysisResponse(
        status=AnalysisStatus.ACCEPTED,
        prediction=PredictionResult(
            category=ServiceCategory.PLUMBING,
            problem="pipe_leak",
            confidence=0.91,
            alternatives=[
                AlternativePrediction(problem="tap_leak", confidence=0.06),
                AlternativePrediction(problem="broken_pipe", confidence=0.03),
            ],
        ),
        recommendation=ServiceRecommendation(
            service="PIPE_REPAIR",
            urgency=UrgencyLevel.MEDIUM,
            estimated_duration_minutes=45,
            skills_required=["pipe_fitting", "leak_detection"],
        ),
        explanation="Detected visible water dripping from the PVC joint under the kitchen sink.",
        follow_up_question=None,
        action_message="High confidence detection. Ready for service booking.",
    )

    json_str = response_payload.model_dump_json(indent=2)
    assert "PIPE_REPAIR" in json_str
    assert "PLUMBING" in json_str
    assert "0.91" in json_str
    print("    [PASS] AnalysisResponse schema successfully validated and serialized.")
    print("\nSample JSON Output matching Java Integration Contract:")
    print(json_str)


if __name__ == "__main__":
    try:
        test_confidence_thresholds()
        test_schema_serialization()
        print("\n[SUCCESS] All Module 2 Schema & Contract tests passed!")
    except Exception as e:
        print(f"\n[ERROR] Test failed: {e}")
        sys.exit(1)
