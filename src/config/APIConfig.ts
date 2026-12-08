import { refreshAccessToken } from "@/service/AuthService";
import { useAuthStore } from "@/store/AuthStore";
import { getQueryClient } from "@/providers";
import { isPublicApiRequest, isValidJwtToken } from "@/lib/auth-session";
import axios, {
    AxiosError,
    AxiosHeaders,
    InternalAxiosRequestConfig,
} from "axios";

const rawConfiguredApiUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim();
const resolvedDefaultApiUrl =
    process.env.NODE_ENV === "production" ? "" : "http://localhost:8080";

export const API_ORIGIN = (rawConfiguredApiUrl || resolvedDefaultApiUrl)
    .replace(/\/+$/, "")
    .replace(/\/api\/v1$/i, "");

export const isBackendBaseUrlValid = (): boolean => {
    if (!API_ORIGIN) return false;
    if (typeof window !== "undefined") {
        const host = window.location.hostname;
        const isRemoteBrowser = host !== "localhost" && host !== "127.0.0.1";
        if (
            isRemoteBrowser &&
            /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(API_ORIGIN)
        ) {
            return false;
        }
    }
    return true;
};

const apicall = axios.create({
    baseURL: API_ORIGIN ? `${API_ORIGIN}/api/v1` : undefined,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
    timeout: 30000,
});

// Auth endpoints must not trigger automatic token refresh
const AUTH_URLS = [
    "/auth/register",
    "/auth/login",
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

const isAuthUrl = (url?: string) =>
    AUTH_URLS.some((endpoint) => url?.includes(endpoint));

const AUTH_FREE_BROWSER_PREFIXES = [
    "/login",
    "/signup",
    "/forgotpassword",
    "/resetpassword",
    "/verify-otp",
    "/home",
    "/search-service",
    "/services",
];

export const redirectToLoginSafely = () => {
    if (typeof window === "undefined") return;
    const path = window.location.pathname || "/";
    if (path === "/" || AUTH_FREE_BROWSER_PREFIXES.some((p) => path.startsWith(p))) {
        return;
    }
    const nextUrl = `/login?redirect=${encodeURIComponent(path + window.location.search)}`;
    window.location.replace(nextUrl);
};

// ----------------------------------
// REFRESH TOKEN LOGIC
// ----------------------------------

let refreshPromise: Promise<string> | null = null;

const doRefresh = async (): Promise<string> => {
    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken || refreshToken === "null" || refreshToken === "undefined") {
        throw new Error("Refresh token not found");
    }

    const response = await refreshAccessToken(refreshToken);

    if (!response?.accessToken || !isValidJwtToken(response.accessToken)) {
        throw new Error("Access token missing or invalid in refresh response");
    }

    useAuthStore.getState().loginData(response);
    return response.accessToken;
};

export const getOrRunRefresh = () => {
    if (!refreshPromise) {
        refreshPromise = doRefresh().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

// ----------------------------------
// REQUEST INTERCEPTOR
// ----------------------------------

apicall.interceptors.request.use(
    async (config) => {
        if (!isBackendBaseUrlValid()) {
            return Promise.reject(
                new AxiosError(
                    "Backend API URL (NEXT_PUBLIC_API_BASE_URL) is not configured for remote access. Deploy the backend or configure a public HTTPS tunnel.",
                    "ERR_BACKEND_NOT_CONFIGURED",
                    config
                )
            );
        }

        const publicEndpoint = isPublicApiRequest(config.url, config.method);
        const state = useAuthStore.getState();
        let token = state.accessToken;

        if (!publicEndpoint) {
            if (!isValidJwtToken(token)) {
                const refreshToken = state.refreshToken;
                if (refreshToken && refreshToken !== "null" && refreshToken !== "undefined") {
                    try {
                        token = await getOrRunRefresh();
                    } catch {
                        useAuthStore.getState().logout(true);
                        getQueryClient().clear();
                        return Promise.reject(
                            new AxiosError(
                                "Authentication session expired.",
                                "ERR_UNAUTHENTICATED",
                                config
                            )
                        );
                    }
                } else {
                    return Promise.reject(
                        new AxiosError(
                            "Authentication required for this endpoint.",
                            "ERR_UNAUTHENTICATED",
                            config
                        )
                    );
                }
            }

            if (token && !isAuthUrl(config.url)) {
                config.headers = AxiosHeaders.from(config.headers);
                config.headers.set("Authorization", `Bearer ${token}`);
            }
        }

        // Allow browser to generate multipart boundary
        if (
            typeof FormData !== "undefined" &&
            config.data instanceof FormData
        ) {
            config.headers?.delete?.("Content-Type");
            if (config.headers) {
                delete config.headers["Content-Type"];
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ----------------------------------
// RESPONSE INTERCEPTOR
// ----------------------------------

type RetryConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
};

apicall.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
        const originalRequest = error.config as RetryConfig | undefined;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            isAuthUrl(originalRequest.url) ||
            isPublicApiRequest(originalRequest.url, originalRequest.method)
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const newAccessToken = await getOrRunRefresh();
            originalRequest.headers = AxiosHeaders.from(originalRequest.headers);
            originalRequest.headers.set("Authorization", `Bearer ${newAccessToken}`);
            return apicall(originalRequest);
        } catch (refreshError) {
            useAuthStore.getState().logout(true);
            getQueryClient().clear();
            redirectToLoginSafely();
            return Promise.reject(refreshError);
        }
    }
);

export default apicall;
