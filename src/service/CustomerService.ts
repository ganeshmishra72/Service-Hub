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

// POST /api/v1/customers/uplaodimage/{userId}  (multipart/form-data)
export const uploadProfileImage = async (
    userId: string,
    file: File
): Promise<CustomerProfileResponseData> => {
    const formData = new FormData();
    formData.append("file", file);   // must match @RequestParam name "file"

    const response = await apicall.post<CustomerProfileResponseData>(

        `${BASE}/uplaodimage/${userId}`,
        formData
        // don't set Content-Type manually; the browser adds the multipart boundary
        , {
            headers: { "Content-Type": "multipart/form-data" }
        });
    return response.data;
};