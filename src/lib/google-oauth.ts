"use client";

export type GooglePopupErrorCode =
  | "NOT_CONFIGURED"
  | "POPUP_BLOCKED"
  | "POPUP_CLOSED"
  | "ACCESS_DENIED"
  | "SCRIPT_LOAD_FAILED"
  | "OAUTH_ERROR";

export class GooglePopupError extends Error {
  readonly code: GooglePopupErrorCode;

  constructor(code: GooglePopupErrorCode, message: string) {
    super(message);
    this.name = "GooglePopupError";
    this.code = code;
  }
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleErrorCallbackPayload {
  type?: string;
  message?: string;
}

interface GoogleOAuth2Api {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    ux_mode?: "popup" | "redirect";
    prompt?: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback?: (error: GoogleErrorCallbackPayload) => void;
  }) => {
    requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
  };
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: GoogleOAuth2Api;
      };
    };
  }
}

const GIS_SCRIPT_URL = "https://accounts.google.com/gsi/client";
let scriptLoadPromise: Promise<void> | null = null;
let activePopupPromise: Promise<string> | null = null;

export const GOOGLE_CLIENT_ID = (
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""
).trim();

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new GooglePopupError(
        "SCRIPT_LOAD_FAILED",
        "Google Sign-In is only available in the browser."
      )
    );
  }

  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_URL}"]`
    );
    if (existing) {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptLoadPromise = null;
          reject(
            new GooglePopupError(
              "SCRIPT_LOAD_FAILED",
              "Failed to load Google Identity Services. Check network connectivity."
            )
          );
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.oauth2) {
        resolve();
      } else {
        scriptLoadPromise = null;
        reject(
          new GooglePopupError(
            "SCRIPT_LOAD_FAILED",
            "Google OAuth client failed to initialize."
          )
        );
      }
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(
        new GooglePopupError(
          "SCRIPT_LOAD_FAILED",
          "Could not load Google Sign-In script. Allow accounts.google.com and try again."
        )
      );
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * Opens a real Google OAuth 2.0 authentication popup window and resolves with
 * a verified Google access token. Concurrent calls reuse the active popup.
 */
export async function requestGoogleAccessTokenPopup(): Promise<string> {
  if (!GOOGLE_CLIENT_ID) {
    throw new GooglePopupError(
      "NOT_CONFIGURED",
      "Google Sign-In is not configured (missing NEXT_PUBLIC_GOOGLE_CLIENT_ID)."
    );
  }

  if (activePopupPromise) {
    return activePopupPromise;
  }

  activePopupPromise = (async () => {
    await loadGoogleIdentityScript();

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      throw new GooglePopupError(
        "SCRIPT_LOAD_FAILED",
        "Google OAuth library unavailable."
      );
    }

    return new Promise<string>((resolve, reject) => {
      let settled = false;

      const finishResolve = (token: string) => {
        if (settled) return;
        settled = true;
        resolve(token);
      };

      const finishReject = (err: GooglePopupError) => {
        if (settled) return;
        settled = true;
        reject(err);
      };

      const tokenClient = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        ux_mode: "popup",
        prompt: "select_account",
        callback: (response: GoogleTokenResponse) => {
          if (response.error) {
            if (response.error === "access_denied") {
              finishReject(
                new GooglePopupError(
                  "ACCESS_DENIED",
                  "Google sign-in was cancelled."
                )
              );
              return;
            }
            finishReject(
              new GooglePopupError(
                "OAUTH_ERROR",
                response.error_description ||
                  `Google authentication error: ${response.error}`
              )
            );
            return;
          }

          if (!response.access_token) {
            finishReject(
              new GooglePopupError(
                "OAUTH_ERROR",
                "Google authentication did not return an access token."
              )
            );
            return;
          }

          finishResolve(response.access_token);
        },
        error_callback: (err: GoogleErrorCallbackPayload) => {
          if (err?.type === "popup_failed_to_open") {
            finishReject(
              new GooglePopupError(
                "POPUP_BLOCKED",
                "Google sign-in popup was blocked by your browser. Please allow popups for this site and try again."
              )
            );
            return;
          }
          if (err?.type === "popup_closed") {
            finishReject(
              new GooglePopupError(
                "POPUP_CLOSED",
                "Google sign-in popup was closed before completion."
              )
            );
            return;
          }
          finishReject(
            new GooglePopupError(
              "OAUTH_ERROR",
              err?.message || "Google sign-in popup encountered an error."
            )
          );
        },
      });

      tokenClient.requestAccessToken({ prompt: "select_account" });
    });
  })().finally(() => {
    activePopupPromise = null;
  });

  return activePopupPromise;
}
