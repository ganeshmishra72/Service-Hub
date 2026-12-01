import { refreshAccessToken } from "@/service/AuthService";
import { useAuthStore } from "@/store/AuthStore";
import { getQueryClient } from "@/providers";
import axios, {
    AxiosError,
    InternalAxiosRequestConfig,
} from "axios";

const apicall = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/v1`,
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
    "/auth/accessToekn/refreshToken",
    "/auth/logout",
    "/auth/verify-email",
    "/auth/resendVerify-email",
    "/auth/send/sms",
];

const isAuthUrl = (url?: string) =>
    AUTH_URLS.some((endpoint) => url?.includes(endpoint));

// ----------------------------------
// REQUEST INTERCEPTOR
// ----------------------------------

apicall.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().accessToken;

        if (token && !isAuthUrl(config.url)) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Allow browser to generate multipart boundary
        if (
            typeof FormData !== "undefined" &&
            config.data instanceof FormData
        ) {
            config.headers.delete?.("Content-Type");
            delete config.headers["Content-Type"];
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ----------------------------------
// REFRESH TOKEN LOGIC
// ----------------------------------

let refreshPromise: Promise<string> | null = null;

const doRefresh = async (): Promise<string> => {
    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken) {
        throw new Error("Refresh token not found");
    }

    // Call your refresh API
    const response = await refreshAccessToken(refreshToken);

    if (!response?.accessToken) {
        throw new Error("Access token missing from refresh response");
    }

    // Store newly generated tokens in Zustand
    useAuthStore.getState().loginData(response);

    return response.accessToken;
};

// ----------------------------------
// RESPONSE INTERCEPTOR
// ----------------------------------

type RetryConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
};

apicall.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
        const originalRequest =
            error.config as RetryConfig | undefined;

        // Refresh only for 401 errors from non-auth endpoints
        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            isAuthUrl(originalRequest.url)
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            // If several requests get 401 simultaneously,
            // all of them wait for one shared refresh request.
            if (!refreshPromise) {
                refreshPromise = doRefresh().finally(() => {
                    refreshPromise = null;
                });
            }

            const newAccessToken = await refreshPromise;

            // Add the new token to the original request
            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            // Retry the original request once
            return apicall(originalRequest);

        } catch (refreshError) {
            // Refresh failed; session is no longer usable
            useAuthStore.getState().logout(true);
            getQueryClient().clear();

            return Promise.reject(refreshError);
        }
    }
);

export default apicall;