import { describe, expect, it, vi } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import {
  extractAuthErrorMessage,
  logAuthErrorDevOnly,
  sanitizeServerErrorMessage,
} from "./auth-errors";

function makeAxiosError(params: {
  code?: string;
  status?: number;
  data?: unknown;
  message?: string;
}) {
  const response =
    params.status !== undefined
      ? {
          status: params.status,
          data: params.data ?? {},
          statusText: "",
          headers: {},
          config: { headers: new AxiosHeaders() },
        }
      : undefined;

  return new AxiosError(
    params.message ?? "Request failed",
    params.code,
    { headers: new AxiosHeaders(), url: "/auth/login" },
    undefined,
    response
  );
}

describe("auth-errors extraction & sanitization", () => {
  it("reports actionable messages for missing remote backend URL and network/CORS failures", () => {
    const missingUrlErr = makeAxiosError({ code: "ERR_BACKEND_NOT_CONFIGURED" });
    expect(extractAuthErrorMessage(missingUrlErr)).toContain("NEXT_PUBLIC_API_BASE_URL");
    expect(extractAuthErrorMessage(missingUrlErr)).not.toContain("Status: undefined");

    const networkErr = makeAxiosError({ code: "ERR_NETWORK" });
    expect(
      extractAuthErrorMessage(networkErr, undefined, {
        apiOrigin: "https://api.example.com",
        pageProtocol: "https:",
      })
    ).toContain("unreachable or blocked by CORS/preflight");

    expect(
      extractAuthErrorMessage(networkErr, undefined, {
        apiOrigin: "http://example.com:8080",
        pageProtocol: "https:",
      })
    ).toContain("insecure HTTP backend URL");

    const timeoutErr = makeAxiosError({ code: "ECONNABORTED" });
    expect(extractAuthErrorMessage(timeoutErr)).toContain("timed out");
  });

  it("maps backend HTTP error statuses cleanly and strips internal traces", () => {
    expect(extractAuthErrorMessage(makeAxiosError({ status: 401 }))).toBe(
      "Invalid email or password."
    );
    expect(extractAuthErrorMessage(makeAxiosError({ status: 404 }))).toContain(
      "Account not found"
    );
    expect(extractAuthErrorMessage(makeAxiosError({ status: 403 }))).toContain(
      "disabled or access is denied"
    );
    expect(extractAuthErrorMessage(makeAxiosError({ status: 503 }))).toContain(
      "Authentication service unavailable"
    );
    expect(
      extractAuthErrorMessage(
        makeAxiosError({
          status: 401,
          data: { message: "Email is not verified. Please verify your email." },
        })
      )
    ).toBe("Email is not verified. Please verify your email.");

    expect(
      sanitizeServerErrorMessage("org.springframework.web.client.HttpClientErrorException: 401")
    ).toBeNull();
    expect(sanitizeServerErrorMessage("User Not found with given email :{}")).toBeNull();
  });

  it("never logs Status: undefined in console errors", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logAuthErrorDevOnly("Login", makeAxiosError({ code: "ERR_NETWORK" }));
    if (process.env.NODE_ENV !== "production") {
      expect(spy).toHaveBeenCalledTimes(1);
      const serialized = JSON.stringify(spy.mock.calls[0]);
      expect(serialized).not.toContain("Status: undefined");
      expect(serialized).toContain("NO_RESPONSE");
    }
    spy.mockRestore();
  });
});
