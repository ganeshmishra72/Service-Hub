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


export const refreshAccessToken = async (refreshToken: string):
    Promise<APIResponse<LoginResponseData>> => {
    const response = await apicall.post<APIResponse<LoginResponseData>>
        ("/auth/accessToekn/refreshToken", null, { params: { refreshToken, }, }); return response.data;
};


export const logout = async (
    refreshToken: string
): Promise<APIResponse<null>> => {
    const response = await apicall.post<APIResponse<null>>(
        "/auth/logout",
        null,
        {
            params: {
                refreshToken,
            },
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

// export const sendSmsOtp = async ( phone: string ): Promise<APIResponse<null>> => { const response = await apicall.post<APIResponse<null>>( "/auth/send/sms", null, { params: { phone, }, } ); return response.data; };