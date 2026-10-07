import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
    AuthService,
    LoginResponseData,
    UserResponseData,
} from "@/lib/Types";

export const useAuthStore = create<AuthService>()(
    persist(
         (set) => ({
            accessToken: null,
            refreshToken: null,

            userId: null,
            email: null,
            firstName: null,
            lastName: null,
            fullName: null,
            role: null,

            expiresIn: null,
            isAuthenticated: false,

            // Login response
            loginData: (loginData: LoginResponseData) => {
                set({
                    accessToken: loginData.accessToken,
                    refreshToken: loginData.refreshToken,

                    userId: loginData.userId,
                    email: loginData.email,
                    role: loginData.role,

                    expiresIn: loginData.expiresIn,

                    isAuthenticated: true,
                });
            },

            // User profile response
            setUser: (user: UserResponseData) => {
                const fullName = `${user.firstName} ${user.lastName}`.trim();

                set({
                    userId: user.id,
                    email: user.email,

                    firstName: user.firstName,
                    lastName: user.lastName,
                    fullName,

                    role: user.role,

                    isAuthenticated: true,
                });
            },

            // Logout
            logout: (silent = false) => {
                set({
                    accessToken: null,
                    refreshToken: null,

                    userId: null,
                    email: null,
                    firstName: null,
                    lastName: null,
                    fullName: null,
                    role: null,

                    expiresIn: null,
                    isAuthenticated: false,
                });

                if (!silent) {
                    console.log("User logged out");
                }
            },
        }),
        {
            name: "auth-storage-service-hub",
        }
    )
);