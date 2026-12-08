import axios from "axios";
import { API_ORIGIN } from "@/config/APIConfig";

const INTERNAL_ERROR_PATTERN =
  /(org\.springframework|java\.\w+\.|jdbc:|sql(?:exception|syntax)|stacktrace|\n\s*at\s+|:\{\}|keycloak token error:)/i;

const GENERIC_HTTP_LABELS = new Set([
  "unauthorized",
  "forbidden",
  "not found",
  "bad request",
  "internal server error",
  "bad gateway",
  "service unavailable",
  "gateway timeout",
]);

export function sanitizeServerErrorMessage(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || INTERNAL_ERROR_PATTERN.test(trimmed)) {
    return null;
  }
  if (GENERIC_HTTP_LABELS.has(trimmed.toLowerCase())) {
    return null;
  }
  // Never show multiline stack traces to end users
  const singleLine = trimmed.split(/\r?\n/)[0]?.trim();
  if (!singleLine || singleLine.length > 240) {
    return null;
  }
  return singleLine;
}

type ErrorResponseData = {
  message?: unknown;
  error?: unknown;
};

export function extractAuthErrorMessage(
  error: unknown,
  fallback = "Login failed. Please try again.",
  options?: { apiOrigin?: string; pageProtocol?: string }
): string {
  const apiOrigin = options?.apiOrigin ?? API_ORIGIN;
  const pageProtocol =
    options?.pageProtocol ??
    (typeof window !== "undefined" ? window.location.protocol : undefined);

  if (axios.isAxiosError(error)) {
    if (error.code === "ERR_BACKEND_NOT_CONFIGURED") {
      return "Backend server is unreachable because NEXT_PUBLIC_API_BASE_URL is missing or points to localhost on this deployed site.";
    }

    if (error.code === "ERR_CANCELED") {
      return "Request was interrupted before completion. Please try again.";
    }

    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "Authentication request timed out. Please verify the backend server is reachable and try again.";
    }

    const status = error.response?.status;
    if (!status) {
      if (pageProtocol === "https:" && /^http:\/\//i.test(apiOrigin)) {
        return "Browser blocked an insecure HTTP backend URL from this HTTPS page. Configure NEXT_PUBLIC_API_BASE_URL with a public HTTPS URL.";
      }
      return "Backend server is unreachable or blocked by CORS/preflight policy. Check the backend server URL and CORS settings.";
    }

    const data = (error.response?.data ?? {}) as ErrorResponseData;
    const safeServerMsg =
      sanitizeServerErrorMessage(data?.message) ??
      sanitizeServerErrorMessage(data?.error);

    if (status === 400) {
      return safeServerMsg || "Invalid login details or unverified account.";
    }
    if (status === 401) {
      return safeServerMsg || "Invalid email or password.";
    }
    if (status === 403) {
      return safeServerMsg || "Account is disabled or access is denied.";
    }
    if (status === 404) {
      return safeServerMsg || "Account not found. Please check your email or sign up.";
    }
    if (status === 429) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (status === 502 || status === 503 || status === 504) {
      return safeServerMsg || "Authentication service unavailable. Please try again shortly.";
    }
    if (status >= 500) {
      return safeServerMsg || "Server returned an error while authenticating. Please try again later.";
    }
    return safeServerMsg || fallback;
  }

  if (error instanceof Error) {
    return sanitizeServerErrorMessage(error.message) || fallback;
  }

  return fallback;
}

export function logAuthErrorDevOnly(label: string, error: unknown): void {
  if (process.env.NODE_ENV === "production") {
    return;
  }
  if (axios.isAxiosError(error)) {
    console.error(`[Auth] ${label} failed`, {
      code: error.code ?? "UNKNOWN",
      status: error.response?.status ?? "NO_RESPONSE",
      url: error.config?.url,
      message: extractAuthErrorMessage(error),
    });
    return;
  }
  console.error(`[Auth] ${label} failed`, error);
}
