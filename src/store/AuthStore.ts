import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
    AuthService,
    LoginResponseData,
    UserResponseData,
} from "@/lib/Types";
import { isValidJwtToken } from "@/lib/auth-session";

const sanitizeToken = (token: string | null | undefined): string | null => {
    if (!token || typeof token !== "string") return null;
    const trimmed = token.trim();
    if (!trimmed || trimmed === "null" || trimmed === "undefined") return null;
    return trimmed;
};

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
            emailVerified: false,
            phoneVerified: false,
            lastLoginAt: null,

            expiresIn: null,
            isAuthenticated: false,
            hasHydrated: false,

            setHasHydrated: (hydrated: boolean) => set({ hasHydrated: hydrated }),

            // Login response
            loginData: (d: LoginResponseData) => {
                const accessToken = sanitizeToken(d.accessToken);
                const refreshToken = sanitizeToken(d.refreshToken);
                if (!accessToken || !isValidJwtToken(accessToken)) {
                    set({
                        accessToken: null,
                        refreshToken: null,
                        userId: null,
                        email: null,
                        role: null,
                        firstName: null,
                        lastName: null,
                        fullName: null,
                        emailVerified: false,
                        phoneVerified: false,
                        lastLoginAt: null,
                        expiresIn: null,
                        isAuthenticated: false,
                    });
                    return;
                }
                const firstName = d.firstName ?? null;
                const lastName = d.lastName ?? null;
                set((state) => ({
                    accessToken,
                    refreshToken,
                    userId: d.userId ?? state.userId,
                    email: d.email ?? state.email,
                    role: d.role ?? state.role,
                    firstName: firstName ?? state.firstName,
                    lastName: lastName ?? state.lastName,
                    fullName: `${firstName ?? state.firstName ?? ""} ${lastName ?? state.lastName ?? ""}`.trim() || null,
                    emailVerified: d.emailVerified ?? state.emailVerified ?? false,
                    phoneVerified: d.phoneVerified ?? state.phoneVerified ?? false,
                    lastLoginAt: d.lastLoginAt ?? state.lastLoginAt ?? null,
                    expiresIn: d.expiresIn,
                    isAuthenticated: true,
                }));
            },

            // User profile response
            setUser: (user: UserResponseData) => {
                const fullName = `${user.firstName} ${user.lastName}`.trim();

                set((state) => ({
                    userId: user.id ?? state.userId,
                    email: user.email ?? state.email,

                    firstName: user.firstName,
                    lastName: user.lastName,
                    fullName,

                    role: user.role ?? state.role,
                    emailVerified: user.emailVerified ?? state.emailVerified,
                    phoneVerified: user.phoneVerified ?? state.phoneVerified,
                    lastLoginAt: user.lastLoginAt ?? state.lastLoginAt,

                    isAuthenticated: Boolean(state.accessToken && isValidJwtToken(state.accessToken)),
                }));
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
                    emailVerified: false,
                    phoneVerified: false,
                    lastLoginAt: null,

                    expiresIn: null,
                    isAuthenticated: false,
                });

                if (typeof window !== "undefined") {
                    try {
                        window.localStorage.removeItem("auth-storage-service-hub");
                    } catch {
                        // ignore storage restrictions
                    }
                }

                if (!silent) {
                    console.log("User logged out");
                }
            },
        }),
        {
            name: "auth-storage-service-hub",
            partialize: (state) => ({
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                userId: state.userId,
                email: state.email,
                firstName: state.firstName,
                lastName: state.lastName,
                fullName: state.fullName,
                role: state.role,
                emailVerified: state.emailVerified,
                phoneVerified: state.phoneVerified,
                lastLoginAt: state.lastLoginAt,
                expiresIn: state.expiresIn,
                isAuthenticated: state.isAuthenticated,
            }),
            onRehydrateStorage: () => (state) => {
                if (!state) return;
                const token = sanitizeToken(state.accessToken);
                if (!token || !isValidJwtToken(token)) {
                    // Keep refreshToken ONLY if it is structurally valid so protected pages can refresh,
                    // otherwise wipe stale unauthenticated session cleanly.
                    const refresh = sanitizeToken(state.refreshToken);
                    if (!refresh) {
                        state.logout(true);
                    } else if (!token) {
                        state.logout(true);
                    } else {
                        // Expired access token: allow interceptor refresh when invoked on an authenticated route,
                        // but do not expose it as an active session to background widgets.
                        state.logout(true);
                    }
                }
                state.setHasHydrated(true);
            },
        }
    )
);
