

import { useMutation } from "@tanstack/react-query";

import axios from "axios";

import toast from "react-hot-toast";

import { jwtDecode } from "jwt-decode";
import { useAuthStore } from "@/store/AuthStore";
import { LoginRequestData, LoginResponseData } from "@/lib/Types";
import { login } from "@/service/AuthService";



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
            console.log("Response", response);

            // Your APIResponse contains LoginResponse inside `data`
            const loginResponse: LoginResponseData = response.data;

            console.log("Login Data", loginData);

            // Decode JWT
            const decoded: JwtPayload = jwtDecode<JwtPayload>(
                loginResponse.accessToken
            );

            console.log("Decoded JWT", decoded);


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

export default useLogin;