import axios, {
  AxiosError,
  AxiosHeaders,
  InternalAxiosRequestConfig,
} from "axios";
import { getOrRunRefresh, redirectToLoginSafely } from "@/config/APIConfig";
import { isValidJwtToken } from "@/lib/auth-session";
import { getQueryClient } from "@/providers";
import { useAuthStore } from "@/store/AuthStore";

const rawConfiguredAiUrl = (process.env.NEXT_PUBLIC_AI_API_BASE_URL || "").trim();

const resolvedDefaultAiUrl =
  process.env.NODE_ENV === "production" ? "" : "http://localhost:8089";

export const AI_API_ORIGIN = (rawConfiguredAiUrl || resolvedDefaultAiUrl)
  .replace(/\/+$/, "")
  .replace(/\/api\/v1\/ai$/i, "")
  .replace(/\/api\/v1$/i, "");

export const isAiBaseUrlConfigured = (): boolean => Boolean(AI_API_ORIGIN);

export const isPublicAiEndpoint = (url?: string, method?: string): boolean => {
  if (!url) return false;
  const normalizedUrl = url.split("?")[0];
  const upperMethod = (method || "GET").toUpperCase();
  if (upperMethod !== "GET") return false;
  return (
    normalizedUrl === "/health" ||
    normalizedUrl.endsWith("/health") ||
    normalizedUrl === "/categories" ||
    normalizedUrl.endsWith("/categories")
  );
};

const aiApicall = axios.create({
  baseURL: AI_API_ORIGIN ? `${AI_API_ORIGIN}/api/v1/ai` : undefined,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
  timeout: 35000,
});

aiApicall.interceptors.request.use(
  async (config) => {
    if (!AI_API_ORIGIN) {
      return Promise.reject(
        new AxiosError(
          "AI service URL (NEXT_PUBLIC_AI_API_BASE_URL) is not configured.",
          "ERR_AI_NOT_CONFIGURED",
          config
        )
      );
    }

    const publicEndpoint = isPublicAiEndpoint(config.url, config.method);
    if (!publicEndpoint) {
      const state = useAuthStore.getState();
      let token = state.accessToken;

      if (!isValidJwtToken(token)) {
        const refreshToken = state.refreshToken;
        if (refreshToken && refreshToken !== "null" && refreshToken !== "undefined") {
          try {
            token = await getOrRunRefresh();
          } catch {
            useAuthStore.getState().logout(true);
            getQueryClient().clear();
            return Promise.reject(
              new AxiosError("Authentication session expired.", "ERR_UNAUTHENTICATED", config)
            );
          }
        } else {
          return Promise.reject(
            new AxiosError("Authentication required for AI endpoint.", "ERR_UNAUTHENTICATED", config)
          );
        }
      }

      if (token) {
        config.headers = AxiosHeaders.from(config.headers);
        config.headers.set("Authorization", `Bearer ${token}`);
      }
    }

    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      config.headers?.delete?.("Content-Type");
      if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

aiApicall.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicAiEndpoint(originalRequest.url, originalRequest.method)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      const newAccessToken = await getOrRunRefresh();
      originalRequest.headers = AxiosHeaders.from(originalRequest.headers);
      originalRequest.headers.set("Authorization", `Bearer ${newAccessToken}`);
      return aiApicall(originalRequest);
    } catch (refreshError) {
      useAuthStore.getState().logout(true);
      getQueryClient().clear();
      redirectToLoginSafely();
      return Promise.reject(refreshError);
    }
  }
);

export interface NormalizedAiError {
  message: string;
  isUnavailable: boolean;
  isTimeout: boolean;
  isCreditsExhausted: boolean;
  isUnauthorized: boolean;
  isInvalidResponse: boolean;
}

export function normalizeAiError(error: unknown): NormalizedAiError {
  if (axios.isAxiosError(error)) {
    const code = error.code || "";
    const status = error.response?.status;
    const responseData = error.response?.data as { detail?: string; message?: string } | undefined;
    const backendDetail = responseData?.detail || responseData?.message;

    if (code === "ERR_AI_NOT_CONFIGURED") {
      return {
        message: "AI service is not configured. Contact the administrator.",
        isUnavailable: true,
        isTimeout: false,
        isCreditsExhausted: false,
        isUnauthorized: false,
        isInvalidResponse: false,
      };
    }

    if (code === "ERR_UNAUTHENTICATED" || status === 401) {
      return {
        message: backendDetail || "Please sign in again to access the AI service.",
        isUnavailable: false,
        isTimeout: false,
        isCreditsExhausted: false,
        isUnauthorized: true,
        isInvalidResponse: false,
      };
    }

    if (status === 402) {
      return {
        message:
          backendDetail ||
          "AI credits exhausted. Check your credit balance in your profile.",
        isUnavailable: false,
        isTimeout: false,
        isCreditsExhausted: true,
        isUnauthorized: false,
        isInvalidResponse: false,
      };
    }

    if (
      code === "ECONNABORTED" ||
      code === "ETIMEDOUT" ||
      error.message.toLowerCase().includes("timeout")
    ) {
      return {
        message:
          "AI service request timed out. Please try again with a smaller image or simpler prompt.",
        isUnavailable: false,
        isTimeout: true,
        isCreditsExhausted: false,
        isUnauthorized: false,
        isInvalidResponse: false,
      };
    }

    if (!error.response || code === "ERR_NETWORK" || status === 502 || status === 503 || status === 504) {
      return {
        message:
          "AI service is currently unreachable. Confirm the FastAPI AI server is running and try again.",
        isUnavailable: true,
        isTimeout: false,
        isCreditsExhausted: false,
        isUnauthorized: false,
        isInvalidResponse: false,
      };
    }

    return {
      message: backendDetail || error.message || "AI request failed.",
      isUnavailable: false,
      isTimeout: false,
      isCreditsExhausted: false,
      isUnauthorized: false,
      isInvalidResponse: false,
    };
  }

  const msg = error instanceof Error ? error.message : "Unexpected AI service error.";
  const isInvalid = msg.toLowerCase().includes("invalid ai");
  return {
    message: msg,
    isUnavailable: false,
    isTimeout: false,
    isCreditsExhausted: false,
    isUnauthorized: false,
    isInvalidResponse: isInvalid,
  };
}

export default aiApicall;
