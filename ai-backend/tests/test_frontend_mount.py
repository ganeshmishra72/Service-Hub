import os
import sys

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


def test_frontend_serving():
    print("[*] Testing Frontend UI serving at root '/' ...")
    response = client.get("/")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    assert "Service HUB" in response.text
    assert "AI Diagnostics" in response.text
    print("    [PASS] Root '/' successfully serves index.html.")

    print("[*] Testing static asset 'style.css' ...")
    css_res = client.get("/style.css")
    assert css_res.status_code == 200
    assert "laserScan" in css_res.text
    print("    [PASS] style.css successfully loaded with animation keyframes.")

    print("[*] Testing static asset 'app.js' ...")
    js_res = client.get("/app.js")
    assert js_res.status_code == 200
    assert "analyze-form" in js_res.text
    print("    [PASS] app.js successfully loaded.")

    print("[*] Verifying API routes still work ...")
    health_res = client.get("/health")
    assert health_res.status_code == 200
    assert health_res.json()["status"] == "ok"
    print("    [PASS] /health API endpoint is functioning normally.")


if __name__ == "__main__":
    try:
        test_frontend_serving()
        print("\n[SUCCESS] Module 5 Frontend & Animations mount verified!")
    except Exception as e:
        print(f"\n[ERROR] Frontend test failed: {e}")
        sys.exit(1)
