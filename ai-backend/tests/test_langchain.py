import os
import sys
import pytest

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.langchain.chains import langchain_diagnostic_service
from app.langchain.output_parser import LangChainDiagnosisOutput
from app.models.schemas import ServiceCategory


@pytest.mark.skipif(not os.getenv("GEMINI_API_KEY"), reason="GEMINI_API_KEY is not configured in .env")
def test_aligned_case():
    print("[*] Testing Case A: Aligned Image Prediction and Customer Text...")
    result: LangChainDiagnosisOutput = langchain_diagnostic_service.analyze_contradiction_and_reconcile(
        predicted_category="PLUMBING",
        predicted_problem="pipe_leak",
        cnn_confidence=0.88,
        customer_description="Water is dripping rapidly from the pipe under the kitchen sink",
        alternatives=[{"problem": "tap_leak", "confidence": 0.08}],
    )

    assert isinstance(result, LangChainDiagnosisOutput)
    assert result.is_contradiction is False, "Unexpected contradiction flagged for aligned input!"
    assert result.resolved_category == ServiceCategory.PLUMBING
    assert result.confidence_assessment >= 0.80

    print(f"    [PASS] No contradiction detected (is_contradiction={result.is_contradiction}).")
    print(f"    [PASS] Reconciled: {result.resolved_problem} ({result.resolved_category.value})")
    print(f"    [PASS] Service:    {result.service} ({result.urgency.value})")
    print(f"    [PASS] Action:     {result.suggested_action}")


@pytest.mark.skipif(not os.getenv("GEMINI_API_KEY"), reason="GEMINI_API_KEY is not configured in .env")
def test_contradiction_case():
    print("\n[*] Testing Case B: Contradiction Detection (Electrical Image vs Plumbing Text)...")
    result: LangChainDiagnosisOutput = langchain_diagnostic_service.analyze_contradiction_and_reconcile(
        predicted_category="ELECTRICAL",
        predicted_problem="damaged_socket",
        cnn_confidence=0.72,
        customer_description="Toilet bowl is blocked and dirty water is overflowing onto the floor",
        alternatives=[{"problem": "exposed_wire", "confidence": 0.15}],
    )

    assert isinstance(result, LangChainDiagnosisOutput)
    assert result.is_contradiction is True, "Expected contradiction to be flagged!"
    assert result.contradiction_detail is not None
    assert len(result.follow_up_questions) > 0

    print(f"    [PASS] Contradiction flagged (is_contradiction={result.is_contradiction})!")
    print(f"    [PASS] Contradiction Detail: {result.contradiction_detail}")
    print(f"    [PASS] Clarifying Questions: {result.follow_up_questions}")
    print(f"    [PASS] Suggested Action:     {result.suggested_action}")


if __name__ == "__main__":
    try:
        test_aligned_case()
        test_contradiction_case()
        print("\n[SUCCESS] All Module 17 LangChain Contradiction & Reasoning tests passed!")
    except Exception as e:
        print(f"\n[ERROR] Module 17 test failed: {e}")
        sys.exit(1)
