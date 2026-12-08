import apicall from "@/config/APIConfig";
import { APIResponse, LoginRequestData, LoginResponseData, RegisterRequestData, UserResponseData, VerifyEmailRequestData } from "@/lib/Types";

export const login = async (
    request: LoginRequestData
): Promise<APIResponse<LoginResponseData>> => {
    const response = await apicall.post<APIResponse<LoginResponseData>>(
        "/auth/login",
        request
    );

    return response.data;
};


export const register = async (
    request: RegisterRequestData
): Promise<APIResponse<UserResponseData>> => {
    const response = await apicall.post<APIResponse<UserResponseData>>(
        "/auth/register",
        request
    );

    return response.data;
};


export const refreshAccessToken = async (
    refreshToken: string
): Promise<LoginResponseData> => {

    const response = await apicall.post<APIResponse<LoginResponseData>>(
        "/auth/accessToekn/refreshToken",
        null,
        {
            params: {
                refreshToken,
            },
            withCredentials: true,
        }
    );

    return response.data.data;
};
export const logout = async (): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/logout",
        null,
        {
            withCredentials: true,
        }
    );

    return response.data;
};

export const verifyEmail = async (
    request: VerifyEmailRequestData
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/verify-email",
        request
    );

    return response.data;
};


export const resendVerificationEmail = async (
    email: string
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/resendVerify-email",
        null,
        {
            params: {
                email,
            },
        }
    );

    return response.data;
};

export const loginWithGoogle = async (
    request: { accessToken?: string; idToken?: string; email?: string; firstName?: string; lastName?: string; providerId?: string }
): Promise<APIResponse<LoginResponseData>> => {
    const response = await apicall.post<APIResponse<LoginResponseData>>(
        "/auth/google",
        request
    );
    return response.data;
};

export const forgotPassword = async (
    email: string
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/forgot-password",
        { email }
    );
    return response.data;
};

export const resetPassword = async (
    token: string,
    newPassword: string
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/reset-password",
        { token, newPassword }
    );
    return response.data;
};

export const sendSmsOtp = async (
    phone: string
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/send/sms",
        null,
        {
            params: { phone },
        }
    );
    return response.data;
};

export const verifyPhone = async (
    phone: string,
    code: string
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/verify-phone",
        { phone, code }
    );
    return response.data;
};
