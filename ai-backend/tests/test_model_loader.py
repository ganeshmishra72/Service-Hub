import os
import sys
import time
import torch

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.ml.model_loader import service_model_loader, ModelLoader


def test_model_loader_singleton():
    print("[*] Testing ModelLoader singleton pattern...")
    loader1 = ModelLoader()
    loader2 = ModelLoader()
    assert loader1 is loader2, "ModelLoader is not a singleton!"
    print("    [PASS] Singleton pattern verified.")


def test_model_loading_and_metadata():
    print("[*] Testing model weight loading & metadata...")
    service_model_loader.load()
    assert service_model_loader.is_loaded is True
    assert len(service_model_loader.idx_to_class) == 12
    assert "version" in service_model_loader.metadata
    print(f"    [PASS] Model loaded: version={service_model_loader.metadata.get('version')}, classes={len(service_model_loader.idx_to_class)}.")


def test_taxonomy_mapping():
    print("[*] Testing problem to service category mapping...")
    cat1 = service_model_loader.get_category_for_class("plumbing_pipe_leak")
    cat2 = service_model_loader.get_category_for_class("electrical_burned_socket")
    cat3 = service_model_loader.get_category_for_class("ac_dirty_filter")

    assert cat1 == "PLUMBING"
    assert cat2 == "ELECTRICAL"
    assert cat3 == "AC"
    print("    [PASS] Taxonomy mapping successfully verified.")


def test_inference_and_latency():
    print("[*] Testing inference latency and output probabilities...")
    dummy_input = torch.randn(1, 3, 224, 224)

    t0 = time.perf_counter()
    top1_idx, top1_conf, all_probs = service_model_loader.predict_tensor(dummy_input)
    latency_ms = (time.perf_counter() - t0) * 1000

    assert 0 <= top1_idx < 12
    assert 0.0 <= top1_conf <= 1.0
    assert len(all_probs) == 12

    # Check softmax sum property (~1.0)
    prob_sum = sum(all_probs.values())
    assert 0.99 <= prob_sum <= 1.01

    predicted_label = service_model_loader.idx_to_class[top1_idx]
    print(f"    [PASS] Predicted: {predicted_label} ({top1_conf*100:.1f}%) in {latency_ms:.2f} ms")


if __name__ == "__main__":
    try:
        test_model_loader_singleton()
        test_model_loading_and_metadata()
        test_taxonomy_mapping()
        test_inference_and_latency()
        print("\n[SUCCESS] All Module 15 Model Loader & Versioning tests passed!")
    except Exception as e:
        print(f"\n[ERROR] Module 15 test failed: {e}")
        sys.exit(1)
