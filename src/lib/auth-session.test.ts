import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { InternalAxiosRequestConfig } from "axios";
import apicall, { isBackendBaseUrlValid } from "@/config/APIConfig";
import { useAuthStore } from "@/store/AuthStore";
import { isPublicApiRequest, isValidJwtToken } from "./auth-session";
import { isValidLatitudeLongitude } from "./geolocation";

function createJwt(sub: string, offsetSeconds = 3600): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ sub, exp: Math.floor(Date.now() / 1000) + offsetSeconds })
  ).toString("base64url");
  return `${header}.${payload}.sig`;
}

describe("auth-session & geolocation guards", () => {
  beforeEach(() => {
    useAuthStore.getState().logout(true);
    useAuthStore.getState().setHasHydrated(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects empty, placeholder, malformed, and expired JWT tokens", () => {
    expect(isValidJwtToken(null)).toBe(false);
    expect(isValidJwtToken(undefined)).toBe(false);
    expect(isValidJwtToken("")).toBe(false);
    expect(isValidJwtToken("null")).toBe(false);
    expect(isValidJwtToken("undefined")).toBe(false);
    expect(isValidJwtToken("not-a-jwt")).toBe(false);
    expect(isValidJwtToken(createJwt("user-1", -120))).toBe(false);
    expect(isValidJwtToken(createJwt("user-1", 3600))).toBe(true);
  });

  it("allows only genuine public API allowlist and blocks protected endpoints", () => {
    expect(isPublicApiRequest("/auth/login", "POST")).toBe(true);
    expect(isPublicApiRequest("/auth/register", "POST")).toBe(true);
    expect(isPublicApiRequest("/categories", "GET")).toBe(true);
    expect(isPublicApiRequest("/services", "GET")).toBe(true);
    expect(isPublicApiRequest("/providers/123/rating", "GET")).toBe(true);
    expect(isPublicApiRequest("/providers/123/reviews", "GET")).toBe(true);
    expect(isPublicApiRequest("/payments/config", "GET")).toBe(true);
    expect(isPublicApiRequest("/ai/health", "GET")).toBe(true);

    // Protected endpoints MUST NOT be public
    expect(isPublicApiRequest("/ai/credits/balance", "GET")).toBe(false);
    expect(isPublicApiRequest("/ai/conversations", "GET")).toBe(false);
    expect(isPublicApiRequest("/customers/me", "GET")).toBe(false);
    expect(isPublicApiRequest("/bookings", "GET")).toBe(false);
    expect(isPublicApiRequest("/payments/customer", "GET")).toBe(false);
    expect(isPublicApiRequest("/categories/cache-evict", "POST")).toBe(false);
    expect(isPublicApiRequest("/admin/bookings", "GET")).toBe(false);
  });

  it("blocks Balance, Conversation, Profile, Wallet, and Booking API calls before dispatch for guest users", async () => {
    const adapterCalls: string[] = [];
    const customAdapter = async (config: InternalAxiosRequestConfig) => {
      adapterCalls.push(config.url ?? "");
      return { data: {}, status: 200, statusText: "OK", headers: {}, config };
    };

    const protectedPaths = [
      "/ai/credits/balance",
      "/ai/conversations",
      "/customers/me",
      "/payments/customer",
      "/bookings",
    ];

    for (const path of protectedPaths) {
      await expect(apicall.get(path, { adapter: customAdapter })).rejects.toMatchObject({
        code: "ERR_UNAUTHENTICATED",
      });
    }
    expect(adapterCalls).toHaveLength(0);

    // Public catalog GET succeeds even without token
    await expect(apicall.get("/services", { adapter: customAdapter })).resolves.toMatchObject({
      status: 200,
    });
    expect(adapterCalls).toEqual(["/services"]);
  });

  it("attaches Bearer token when logged in and blocks again immediately after logout", async () => {
    const token = createJwt("user-123", 3600);
    useAuthStore.getState().loginData({
      accessToken: token,
      refreshToken: "refresh-123",
      userId: "user-123",
      email: "user@example.com",
      role: "CUSTOMER",
      expiresIn: "3600",
      message: null,
    });

    const sentHeaders: Array<string | undefined> = [];
    const customAdapter = async (config: InternalAxiosRequestConfig) => {
      sentHeaders.push(config.headers?.Authorization as string | undefined || config.headers?.get?.("Authorization") as string | undefined);
      return { data: { remainingCredits: 500 }, status: 200, statusText: "OK", headers: {}, config };
    };

    await apicall.get("/ai/credits/balance", { adapter: customAdapter });
    await apicall.get("/ai/conversations", { adapter: customAdapter });
    expect(sentHeaders).toEqual([`Bearer ${token}`, `Bearer ${token}`]);

    // Logout clears token & re-enables guest blocking
    useAuthStore.getState().logout(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    await expect(
      apicall.get("/ai/credits/balance", { adapter: customAdapter })
    ).rejects.toMatchObject({ code: "ERR_UNAUTHENTICATED" });
  });

  it("rejects swapped or null-island geolocation coordinates", () => {
    expect(isValidLatitudeLongitude(0, 0)).toBe(false);
    expect(isValidLatitudeLongitude(95.0, 73.8)).toBe(false);
    expect(isValidLatitudeLongitude(18.5204, 185.0)).toBe(false);
    expect(isValidLatitudeLongitude(18.5204, 73.8567)).toBe(true);
  });

  it("rejects localhost API_ORIGIN when running inside a remote browser origin", async () => {
    vi.stubGlobal("window", { location: { hostname: "rdm-servicehub.vercel.app" } });
    expect(isBackendBaseUrlValid()).toBe(false);
    await expect(
      apicall.post("/auth/login", { email: "a@b.c", password: "secret" })
    ).rejects.toMatchObject({ code: "ERR_BACKEND_NOT_CONFIGURED" });

    vi.stubGlobal("window", { location: { hostname: "localhost" } });
    expect(isBackendBaseUrlValid()).toBe(true);
  });
});
