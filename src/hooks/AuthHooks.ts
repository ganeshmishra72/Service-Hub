import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { jwtDecode } from "jwt-decode";

import { useAuthStore } from "@/store/AuthStore";
import { LoginRequestData, LoginResponseData, RegisterRequestData } from "@/lib/Types";
import { login, logout, register } from "@/service/AuthService";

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

            console.error("========== LOGIN ERROR ==========");

            if (axios.isAxiosError(error)) {

                console.error("Status:", error.response?.status);
                console.error("Response:", error.response?.data);
                console.error("Request URL:", error.config?.url);
                console.error("Base URL:", error.config?.baseURL);
                console.error("Request Method:", error.config?.method);
                console.error("Request Data:", error.config?.data);

                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Login Failed";

                toast.error(message);

            } else {

                console.error(error);
                toast.error("Something went wrong");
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

        mutationFn: (
            refreshToken: string
        ) =>
            logout(refreshToken),

        onSuccess: (response) => {

            /**
             * Clear Zustand authentication state
             */
            logoutStore();

            toast.success(
                response.message ||
                "Logout Successful"
            );
        },

        onError: (error) => {

            console.error(
                "Logout Error:",
                error
            );

            /**
             * Even if backend logout fails,
             * clear local authentication state.
             */
            logoutStore();

            if (axios.isAxiosError(error)) {

                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Logout failed";

                toast.error(message);

            } else {

                toast.error(
                    "Logout failed"
                );
            }
        },
    });
};


export { useLogin, useRegister, useLogout };