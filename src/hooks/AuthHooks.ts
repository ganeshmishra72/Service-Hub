import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { jwtDecode } from "jwt-decode";

import { getQueryClient } from "@/providers";
import {
    extractAuthErrorMessage,
    logAuthErrorDevOnly,
} from "@/lib/auth-errors";
import { isValidJwtToken } from "@/lib/auth-session";
import { useAuthStore } from "@/store/AuthStore";
import {
    LoginRequestData,
    LoginResponseData,
    RegisterRequestData,
} from "@/lib/Types";
import { login, logout, register, loginWithGoogle } from "@/service/AuthService";

type JwtPayload = {
    sub?: string;
    exp?: number;
    iat?: number;
    name?: string;
    given_name?: string;
    family_name?: string;
    preferred_username?: string;
    email?: string;
};

function decodeJwtSafely(token: string): JwtPayload {
    try {
        return jwtDecode<JwtPayload>(token);
    } catch {
        return {};
    }
}

function applyAuthenticatedSession(
    loginResponse: LoginResponseData | undefined,
    successToast: string
) {
    if (!loginResponse?.accessToken || !isValidJwtToken(loginResponse.accessToken)) {
        throw new Error("Invalid session token returned from authentication server.");
    }
    const decoded = decodeJwtSafely(loginResponse.accessToken);
    const { loginData, setUser } = useAuthStore.getState();
    const canonicalUserId = decoded.sub || loginResponse.userId;

    getQueryClient().clear();

    loginData({
        accessToken: loginResponse.accessToken,
        refreshToken: loginResponse.refreshToken,
        userId: canonicalUserId,
        email: loginResponse.email || decoded.email || "",
        role: loginResponse.role,
        expiresIn: loginResponse.expiresIn,
        message: loginResponse.message,
        firstName: loginResponse.firstName || decoded.given_name,
        lastName: loginResponse.lastName || decoded.family_name,
        emailVerified: loginResponse.emailVerified,
        phoneVerified: loginResponse.phoneVerified,
        lastLoginAt: loginResponse.lastLoginAt,
    });

    setUser({
        id: canonicalUserId,
        email: loginResponse.email || decoded.email || "",
        role: loginResponse.role,
        firstName: loginResponse.firstName || decoded.given_name || "",
        lastName: loginResponse.lastName || decoded.family_name || "",
        phoneNumber: "",
        emailVerified: loginResponse.emailVerified,
        phoneVerified: loginResponse.phoneVerified,
        lastLoginAt: loginResponse.lastLoginAt,
        message: "",
    });

    toast.success(successToast);
}

const useLogin = () => {
    return useMutation({
        mutationFn: (request: LoginRequestData) => login(request),

        onSuccess: (response) => {
            applyAuthenticatedSession(response?.data, "Login successful");
        },

        onError: (error) => {
            logAuthErrorDevOnly("Login", error);
            toast.error(extractAuthErrorMessage(error, "Login failed. Please try again."));
        },
    });
};

export const useGoogleLogin = () => {
    return useMutation({
        mutationFn: (request: {
            accessToken?: string;
            idToken?: string;
            email?: string;
            firstName?: string;
            lastName?: string;
            providerId?: string;
        }) => loginWithGoogle(request),

        onSuccess: (response) => {
            applyAuthenticatedSession(response?.data, "Google login successful");
        },

        onError: (error) => {
            logAuthErrorDevOnly("GoogleLogin", error);
            toast.error(
                extractAuthErrorMessage(error, "Google login failed. Please try again.")
            );
        },
    });
};

const useRegister = () => {
    return useMutation({
        mutationFn: (request: RegisterRequestData) => register(request),

        onSuccess: (response) => {
            toast.success(
                response.data?.message || "Registration Successful"
            );
        },

        onError: (error) => {
            logAuthErrorDevOnly("Register", error);
            toast.error(
                extractAuthErrorMessage(error, "Registration failed. Please try again.")
            );
        },
    });
};

const useLogout = () => {
    const logoutStore = useAuthStore((state) => state.logout);

    return useMutation({
        mutationFn: () => logout(),

        onSuccess: (response) => {
            logoutStore();
            getQueryClient().clear();
            toast.success(response.message || "Logout Successful");
        },

        onError: (error) => {
            logAuthErrorDevOnly("Logout", error);
            logoutStore();
            getQueryClient().clear();
            toast.error(
                extractAuthErrorMessage(error, "Logout completed locally.")
            );
        },
    });
};

export { useLogin, useRegister, useLogout };
