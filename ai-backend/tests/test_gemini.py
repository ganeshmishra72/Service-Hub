import os
import sys
import pytest
from dotenv import load_dotenv

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

# Load environment variables
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
model_name = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")


def test_gemini_connection():
    if not api_key:
        pytest.skip("GEMINI_API_KEY is missing in your .env file. Skipping live Gemini test.")

    from google import genai
    from google.genai.errors import ServerError

    client = genai.Client(api_key=api_key)
    print(f"[*] Testing Gemini connection using model: {model_name} ...")

    try:
        response = client.models.generate_content(
            model=model_name,
            contents="In one short sentence, identify what causes a leaking pipe under a sink.",
        )
        assert response.text is not None and len(response.text.strip()) > 0
        print("\n[SUCCESS] Gemini API responded:")
        print(f">> {response.text.strip()}\n")
    except ServerError:
        print(f"[WARN] {model_name} is experiencing temporary high demand. Testing fallback 'gemini-3.1-flash-lite'...")
        fallback_response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents="In one short sentence, identify what causes a leaking pipe under a sink.",
        )
        assert fallback_response.text is not None
        print("\n[SUCCESS] Fallback responded:")
        print(f">> {fallback_response.text.strip()}\n")


if __name__ == "__main__":
    if not api_key:
        print("[WARN] GEMINI_API_KEY is not set in your .env file. Please add it to test Gemini.")
    else:
        test_gemini_connection()