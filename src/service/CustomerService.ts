import apicall from "@/config/APIConfig";
import { CreateCustomerProfileRequestData, CustomerProfileResponseData, UpdateCustomerProfileRequestData } from "@/types/customer";


const BASE = "/customers";

// GET /api/v1/customers/me
export const getMyProfile = async (): Promise<CustomerProfileResponseData> => {
    const response = await apicall.get<CustomerProfileResponseData>(`${BASE}/me`);
    return response.data;
};

export const getAllProfiles = async (): Promise<CustomerProfileResponseData[]> => {
    const response = await apicall.get<CustomerProfileResponseData[]>("/customers");
    return response.data;
};

// POST /api/v1/customers/me
export const createMyProfile = async (
    request: CreateCustomerProfileRequestData
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.post<CustomerProfileResponseData>(
        `${BASE}/me`,
        request
    );
    return response.data;
};

// PUT /api/v1/customers/me
export const updateMyProfile = async (
    request: UpdateCustomerProfileRequestData
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.put<CustomerProfileResponseData>(
        `${BASE}/me`,
        request
    );
    return response.data;
};

// GET /api/v1/customers/{id}
export const getProfileById = async (
    id: string
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.get<CustomerProfileResponseData>(`${BASE}/${id}`);
    return response.data;
};

// GET /api/v1/customers/user/{userId}
export const getProfileByUserId = async (
    userId: string
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.get<CustomerProfileResponseData>(
        `${BASE}/user/${userId}`
    );
    return response.data;
};

// POST /api/v1/customers/me/profile-image (derives authenticated customer UUID from JWT on backend)
export const uploadProfileImage = async (
    userIdOrFile: string | File,
    maybeFile?: File
): Promise<CustomerProfileResponseData> => {
    const file = userIdOrFile instanceof File ? userIdOrFile : maybeFile;
    if (!file) {
        throw new Error("Image file is required");
    }
    const formData = new FormData();
    formData.append("file", file);

    const response = await apicall.post<CustomerProfileResponseData>(
        `${BASE}/me/profile-image`,
        formData
    );
    return response.data;
};
