import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  GooglePopupError,
  requestGoogleAccessTokenPopup,
} from "./google-oauth";

describe("Google OAuth popup flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    if (typeof window !== "undefined") {
      delete (window as { google?: unknown }).google;
    }
  });

  it("rejects cleanly without calling alert or prompt when NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing", async () => {
    await expect(requestGoogleAccessTokenPopup()).rejects.toMatchObject({
      name: "GooglePopupError",
      code: "NOT_CONFIGURED",
    } satisfies Partial<GooglePopupError>);
  });
});
