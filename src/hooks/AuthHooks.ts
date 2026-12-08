import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { jwtDecode } from "jwt-decode";

import { getQueryClient } from "@/providers";
import { isValidJwtToken } from "@/lib/auth-session";
import { useAuthStore } from "@/store/AuthStore";
import { LoginRequestData, RegisterRequestData } from "@/lib/Types";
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

const useLogin = () => {

    const loginData = useAuthStore((state) => state.loginData);
    const setUser = useAuthStore((state) => state.setUser);

    return useMutation({

        mutationFn: (loginData: LoginRequestData) =>
            login(loginData),

        onSuccess: (response) => {

            const loginResponse = response.data;
            const decoded = jwtDecode<JwtPayload>(loginResponse.accessToken);
            getQueryClient().clear();

            loginData({
                accessToken: loginResponse.accessToken,
                refreshToken: loginResponse.refreshToken,
                userId: loginResponse.userId,
                email: loginResponse.email,
                role: loginResponse.role,
                expiresIn: loginResponse.expiresIn,
                message: loginResponse.message,
            });

            setUser({
                id: loginResponse.userId,
                email: loginResponse.email,
                role: loginResponse.role,
                firstName: decoded.given_name ?? "",
                lastName: decoded.family_name ?? "",
                phoneNumber: "",
                message: "",
            });

            toast.success("Login Successful");
        },

        onError: (error) => {
            if (axios.isAxiosError(error)) {
                console.error("Login failed. Status:", error.response?.status);

                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    (error.code === "ERR_CANCELED" ? "Login request was interrupted. Please try again." : "Login Failed");

                toast.error(message);
            } else {
                toast.error("Something went wrong");
            }
        },
    });
};
export const useGoogleLogin = () => {
    const loginData = useAuthStore((state) => state.loginData);
    const setUser = useAuthStore((state) => state.setUser);

    return useMutation({
        mutationFn: (request: { accessToken?: string; idToken?: string; email?: string; firstName?: string; lastName?: string; providerId?: string }) =>
            loginWithGoogle(request),

        onSuccess: (response) => {
            const loginResponse = response.data;
            if (!loginResponse?.accessToken || !isValidJwtToken(loginResponse.accessToken)) {
                throw new Error("Invalid session token returned from Google login.");
            }
            const decoded = jwtDecode<JwtPayload>(loginResponse.accessToken);
            getQueryClient().clear();
            loginData({
                accessToken: loginResponse.accessToken,
                refreshToken: loginResponse.refreshToken,
                userId: loginResponse.userId,
                email: loginResponse.email,
                role: loginResponse.role,
                expiresIn: loginResponse.expiresIn,
                message: loginResponse.message,
            });

            setUser({
                id: loginResponse.userId,
                email: loginResponse.email,
                role: loginResponse.role,
                firstName: loginResponse.firstName || decoded.given_name || "",
                lastName: loginResponse.lastName || decoded.family_name || "",
                phoneNumber: "",
                message: "",
            });

            toast.success("Google Login Successful");
        },

        onError: (error) => {
            if (axios.isAxiosError(error)) {
                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Google Login Failed";
                toast.error(message);
            } else {
                toast.error("Something went wrong with Google Login");
            }
        },
    });
};

const useRegister = () => {

    return useMutation({


        mutationFn: (request: RegisterRequestData) =>
            register(request),

        onSuccess: (response) => {

            console.log("Register Response:", response);

            toast.success(
                response.data?.message || "Registration Successful"
            );

        },

        onError: (error) => {

            console.error("Register Error:", error);

            if (axios.isAxiosError(error)) {

                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Registration Failed";

                toast.error(message);

            } else {

                toast.error("Something went wrong");
            }
        },
    });
};
const useLogout = () => {

    const logoutStore = useAuthStore(
        (state) => state.logout
    );

    return useMutation({

        mutationFn: () => logout(),

        onSuccess: (response) => {

            // Clear Zustand authentication state
            logoutStore();

            // Clear React Query cache
            getQueryClient().clear();

            toast.success(
                response.message || "Logout Successful"
            );
        },

        onError: (error) => {

            console.error("Logout Error:", error);

            // Clear local authentication state
            // even if backend logout fails
            logoutStore();

            // Clear cached user data
            getQueryClient().clear();

            if (axios.isAxiosError(error)) {

                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Logout failed";

                toast.error(message);

            } else {

                toast.error("Logout failed");
            }
        },
    });
};

export { useLogin, useRegister, useLogout };