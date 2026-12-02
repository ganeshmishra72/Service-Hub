import { beforeEach, describe, expect, it } from "vitest";
import aiApicall, {
  AI_API_ORIGIN,
  isPublicAiEndpoint,
  normalizeAiError,
} from "@/config/AIConfig";
import { useAuthStore } from "@/store/AuthStore";
import { AxiosError } from "axios";

function createJwt(sub: string, offsetSeconds = 3600): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ sub, exp: Math.floor(Date.now() / 1000) + offsetSeconds })
  ).toString("base64url");
  return `${header}.${payload}.sig`;
}

describe("AIConfig centralized FastAPI client", () => {
  beforeEach(() => {
    useAuthStore.getState().logout(true);
    useAuthStore.getState().setHasHydrated(true);
  });

  it("points baseURL at configured AI origin /api/v1/ai", () => {
    expect(AI_API_ORIGIN).toBeTruthy();
    expect(aiApicall.defaults.baseURL).toBe(`${AI_API_ORIGIN}/api/v1/ai`);
  });

  it("allows /health and /categories publicly and blocks protected AI endpoints for guests", async () => {
    expect(isPublicAiEndpoint("/health", "GET")).toBe(true);
    expect(isPublicAiEndpoint("/categories", "GET")).toBe(true);
    expect(isPublicAiEndpoint("/analyze", "POST")).toBe(false);
    expect(isPublicAiEndpoint("/chat", "POST")).toBe(false);
    expect(isPublicAiEndpoint("/conversations", "GET")).toBe(false);

    const calls: string[] = [];
    const customAdapter = async (config: any) => {
      calls.push(config.url);
      return { data: { status: "ok" }, status: 200, statusText: "OK", headers: {}, config };
    };

    await expect(aiApicall.get("/health", { adapter: customAdapter })).resolves.toMatchObject({
      status: 200,
    });
    expect(calls).toEqual(["/health"]);

    await expect(aiApicall.post("/chat", { message: "hi" }, { adapter: customAdapter })).rejects.toMatchObject({
      code: "ERR_UNAUTHENTICATED",
    });
    await expect(aiApicall.get("/conversations", { adapter: customAdapter })).rejects.toMatchObject({
      code: "ERR_UNAUTHENTICATED",
    });
    expect(calls).toEqual(["/health"]);
  });

  it("forwards Bearer JWT to FastAPI when authenticated and normalizes offline/timeout errors", async () => {
    const token = createJwt("user-ai-1", 3600);
    useAuthStore.getState().loginData({
      accessToken: token,
      refreshToken: "refresh-1",
      userId: "user-ai-1",
      email: "user@example.com",
      role: "CUSTOMER",
      expiresIn: "3600",
      message: null,
    });

    let authHeader: string | undefined;
    const customAdapter = async (config: any) => {
      authHeader = config.headers?.Authorization || config.headers?.get?.("Authorization");
      return { data: { reply: "ok", conversation_id: "c1" }, status: 200, statusText: "OK", headers: {}, config };
    };

    await aiApicall.post("/chat", { message: "test" }, { adapter: customAdapter });
    expect(authHeader).toBe(`Bearer ${token}`);

    const netErr = new AxiosError("Network Error", "ERR_NETWORK");
    expect(normalizeAiError(netErr).isUnavailable).toBe(true);

    const timeoutErr = new AxiosError("timeout of 35000ms exceeded", "ECONNABORTED");
    expect(normalizeAiError(timeoutErr).isTimeout).toBe(true);
  });
});
