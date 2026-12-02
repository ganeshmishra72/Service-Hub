export type Role = "CUSTOMER" | "ADMIN" | "PROVIDER" | "SUPPORT";

export type LoginRequestData = {
    email: string;
    password: string;
};

export type APIResponse<T> = {
    message: string;
    status: boolean;
    time: string;
    data: T;
};
export type LoginResponseData = {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
    userId: string;
    role: Role;
    email: string;
    firstName?: string;
    lastName?: string;
    message: string | null;
};

export type UserResponseData = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    role: Role;
    message: string;
};

export type AuthService = {
    accessToken: string | null;
    refreshToken: string | null;

    userId: string | null;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    fullName: string | null;
    role: Role | null;

    expiresIn: string | null;
    isAuthenticated: boolean;
    hasHydrated: boolean;

    setHasHydrated: (hydrated: boolean) => void;

    loginData: (loginData: LoginResponseData) => void;

    setUser: (user: UserResponseData) => void;

    logout: (silent?: boolean) => void;
};

export type RegisterRequestData = {
    username: string

    fullName: string;

    email: string;

    phoneNumber: string;

    password: string;

    role: Role;
};


export type VerifyEmailRequestData = {
    email: string;
    code: string;
};
