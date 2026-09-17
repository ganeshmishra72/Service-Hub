import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { jwtDecode } from "jwt-decode";

import { useAuthStore } from "@/store/AuthStore";
import { LoginRequestData, LoginResponseData, RegisterRequestData } from "@/lib/Types";
import { login, register } from "@/service/AuthService";

type JwtPayload = {
    sub?: string;
    exp?: number;
    iat?: number;
    [key: string]: any;
};

const useLogin = () => {

    const loginData = useAuthStore((state) => state.loginData);

    return useMutation({

        mutationFn: (loginData: LoginRequestData) =>
            login(loginData),

        onSuccess: (response) => {

            console.log("Full Response:", response);

            // Your API response:
            // response.data.data = actual LoginResponseData
            const loginResponse: LoginResponseData = response.data;

            console.log("Login Data:", loginResponse);

            // Decode JWT
            const decoded: JwtPayload = jwtDecode<JwtPayload>(
                loginResponse.accessToken
            );

            console.log("Decoded JWT:", decoded);

            // Store authentication data
            loginData({
                accessToken: loginResponse.accessToken,
                refreshToken: loginResponse.refreshToken,
                userId: loginResponse.userId,
                email: loginResponse.email,
                role: loginResponse.role,
                expiresIn: loginResponse.expiresIn,
                message: loginResponse.message,
            });

            toast.success("Login Successful");
        },

        onError: (error) => {

            console.error("Login Error:", error);

            if (axios.isAxiosError(error)) {

                const message =
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Login Failed";

                toast.error(message);

            } else {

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


export { useLogin, useRegister };