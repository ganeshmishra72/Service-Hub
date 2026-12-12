import { jwtDecode } from "jwt-decode";
import { useAuthStore } from "@/store/AuthStore";
import type { Role } from "@/lib/Types";

type DecodedJwt = {
  sub?: string;
  exp?: number;
};

/**
 * Normalizes backend/frontend role strings (e.g. "ROLE_ADMIN" -> "ADMIN").
 */
export function normalizeRole(role: string | null | undefined): Role | null {
  if (!role || typeof role !== "string") return null;
  const cleaned = role.trim().replace(/^ROLE_/i, "").toUpperCase();
  if (cleaned === "CUSTOMER" || cleaned === "ADMIN" || cleaned === "PROVIDER" || cleaned === "SUPPORT") {
    return cleaned;
  }
  return null;
}

/**
 * Checks that a JWT string is non-empty, not a serialized placeholder ("null"/"undefined"),
 * structurally valid (3 dot-separated segments), and not expired.
 */
export function isValidJwtToken(token: string | null | undefined, leewaySeconds = 5): boolean {
  if (!token || typeof token !== "string") return false;
  const trimmed = token.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return false;
  if (trimmed.split(".").length !== 3) return false;

  try {
    const decoded = jwtDecode<DecodedJwt>(trimmed);
    if (typeof decoded.exp === "number") {
      const nowSeconds = Date.now() / 1000;
      if (decoded.exp <= nowSeconds - leewaySeconds) {
        return false;
      }
    }
    return Boolean(decoded.sub);
  } catch {
    return false;
  }
}

/**
 * Checks whether the current Zustand auth snapshot represents a verified authenticated session.
 */
export function hasValidAuthSnapshot(): boolean {
  const state = useAuthStore.getState();
  return (
    state.hasHydrated &&
    state.isAuthenticated &&
    isValidJwtToken(state.accessToken)
  );
}

/**
 * Reactive hook for React Query `enabled` flags and authenticated UI gating.
 * Returns true ONLY after Zustand hydration completes AND a valid, non-expired JWT exists.
 */
export function useHasValidAuthSession(): boolean {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);
  return hasHydrated && isAuthenticated && isValidJwtToken(accessToken);
}

/**
 * Returns true when an API request targets a genuinely public endpoint that does
 * not require an Authorization header.
 */
export function isPublicApiRequest(url?: string, method?: string): boolean {
  if (!url) return false;
  const normalizedUrl = url.split("?")[0];
  const upperMethod = (method || "GET").toUpperCase();

  const publicAuthPrefixes = [
    "/auth/login",
    "/auth/register",
    "/auth/google",
    "/auth/accessToekn/refreshToken",
    "/auth/logout",
    "/auth/verify-email",
    "/auth/resendVerify-email",
    "/auth/send/sms",
    "/auth/verify-phone",
    "/auth/forgot-password",
    "/auth/reset-password",
  ];
  if (publicAuthPrefixes.some((p) => normalizedUrl.includes(p))) {
    return true;
  }

  if (normalizedUrl.includes("/payments/webhook")) {
    return true;
  }

  if (upperMethod === "GET") {
    if (
      normalizedUrl.includes("/categories") &&
      !normalizedUrl.includes("/cache-evict")
    ) {
      return true;
    }
    if (normalizedUrl.includes("/services")) {
      return true;
    }
    if (/\/providers\/[^/]+\/(reviews|rating)(\/|$)/.test(normalizedUrl)) {
      return true;
    }
    if (normalizedUrl.endsWith("/payments/config")) {
      return true;
    }
    if (
      normalizedUrl === "/health" ||
      normalizedUrl.endsWith("/ai/health") ||
      normalizedUrl.endsWith("/ai/categories")
    ) {
      return true;
    }
  }

  return false;
}
