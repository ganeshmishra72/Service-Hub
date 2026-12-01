import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockApicall } = vi.hoisted(() => ({
  mockApicall: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/config/APIConfig", () => ({ default: mockApicall }));

import { login, refreshAccessToken, register } from "./AuthService";

beforeEach(() => {
  vi.clearAllMocks();
  mockApicall.post.mockResolvedValue({ data: { data: {} } });
});

describe("AuthService contract", () => {
  it("logs in with POST /auth/login", async () => {
    await login({ email: "a@b.c", password: "secret123" });
    expect(mockApicall.post).toHaveBeenCalledWith("/auth/login", {
      email: "a@b.c",
      password: "secret123",
    });
  });

  it("registers with POST /auth/register", async () => {
    const request = {
      username: "u",
      fullName: "A B",
      email: "a@b.c",
      phoneNumber: "1234",
      password: "secret123",
      role: "CUSTOMER" as const,
    };
    await register(request);
    expect(mockApicall.post).toHaveBeenCalledWith("/auth/register", request);
  });

  it("sends the refresh token as a query param (backend uses @RequestParam)", async () => {
    await refreshAccessToken("refresh-token-value");
    expect(mockApicall.post).toHaveBeenCalledWith(
      "/auth/accessToekn/refreshToken",
      null,
      { params: { refreshToken: "refresh-token-value" }, withCredentials: true }
    );
  });
});
