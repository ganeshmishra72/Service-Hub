import { describe, expect, it } from "vitest";

import { isUuid, readFunnelParams, withFunnelParams } from "./funnel-params";

describe("isUuid", () => {
  it("accepts valid UUIDs", () => {
    expect(isUuid("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
  });

  it("rejects mock funnel ids and empty values", () => {
    expect(isUuid("ac-service")).toBe(false);
    expect(isUuid("p1")).toBe(false);
    expect(isUuid("")).toBe(false);
    expect(isUuid(null)).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});

describe("readFunnelParams", () => {
  it("reads known params and ignores the rest", () => {
    const params = readFunnelParams(
      new URLSearchParams("service=abc&address=def&scheduledAt=2026-01-01&foo=bar")
    );
    expect(params).toEqual({
      service: "abc",
      address: "def",
      scheduledAt: "2026-01-01",
    });
  });
});

describe("withFunnelParams", () => {
  it("preserves funnel params and merges extras", () => {
    const url = withFunnelParams(
      "/request/summary",
      { service: "svc", address: "addr" },
      { scheduledAt: "2026-01-01T10:00:00.000Z" }
    );
    expect(url).toBe(
      "/request/summary?service=svc&address=addr&scheduledAt=2026-01-01T10%3A00%3A00.000Z"
    );
  });

  it("omits missing params", () => {
    expect(withFunnelParams("/request/summary", {})).toBe("/request/summary");
  });
});
