import { describe, expect, it } from "vitest";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import {
  calculateRetryDelay,
  createAppQueryClient,
  shouldRetryQuery,
} from "./providers";

function axiosWithStatus(status?: number, code?: string) {
  const response: AxiosResponse | undefined =
    status !== undefined
      ? {
          status,
          data: {},
          statusText: "",
          headers: {},
          config: { headers: new AxiosHeaders() },
        }
      : undefined;
  return new AxiosError("Error", code, undefined, undefined, response);
}

describe("React Query central configuration & smart retry", () => {
  it("does not retry permanent 4xx client errors or unauthenticated requests", () => {
    expect(shouldRetryQuery(0, axiosWithStatus(400))).toBe(false);
    expect(shouldRetryQuery(0, axiosWithStatus(401))).toBe(false);
    expect(shouldRetryQuery(0, axiosWithStatus(403))).toBe(false);
    expect(shouldRetryQuery(0, axiosWithStatus(404))).toBe(false);
    expect(shouldRetryQuery(0, axiosWithStatus(undefined, "ERR_UNAUTHENTICATED"))).toBe(false);
    expect(shouldRetryQuery(0, axiosWithStatus(undefined, "ERR_BACKEND_NOT_CONFIGURED"))).toBe(false);
    expect(shouldRetryQuery(0, axiosWithStatus(undefined, "ERR_CANCELED"))).toBe(false);
  });

  it("retries transient network/5xx errors once with exponential backoff", () => {
    expect(shouldRetryQuery(0, axiosWithStatus(undefined, "ERR_NETWORK"))).toBe(true);
    expect(shouldRetryQuery(0, axiosWithStatus(503))).toBe(true);
    expect(shouldRetryQuery(0, axiosWithStatus(429))).toBe(true);
    expect(shouldRetryQuery(1, axiosWithStatus(503))).toBe(false);

    expect(calculateRetryDelay(0)).toBe(1000);
    expect(calculateRetryDelay(1)).toBe(2000);
    expect(calculateRetryDelay(5)).toBe(10000);
  });

  it("configures sensible v5 QueryClient defaults", () => {
    const qc = createAppQueryClient();
    const defaults = qc.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(120_000);
    expect(defaults.queries?.gcTime).toBe(600_000);
    expect(defaults.queries?.refetchOnWindowFocus).toBe(false);
    expect(defaults.queries?.refetchOnReconnect).toBe(true);
    expect(defaults.mutations?.retry).toBe(false);
  });
});
