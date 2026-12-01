
import apicall from "@/config/APIConfig";
import {
    CreateProviderProfileRequest,
    UpdateProviderProfileRequest,
    AddProviderServiceRequest,
    UpdateAvailabilityRequest,
    ProviderProfileResponse,
    ProviderServiceResponse,
} from "@/types/provider";

// --- API Functions ---

export const getAllProviders = async (): Promise<ProviderProfileResponse[]> => {
    const response = await apicall.get<ProviderProfileResponse[]>("/providers");
    return response.data;
};

export const getMyProviderProfile = async (): Promise<ProviderProfileResponse> => {
    const response = await apicall.get<ProviderProfileResponse>("/providers/me");
    return response.data;
};

export const createMyProviderProfile = async (
    request: CreateProviderProfileRequest
): Promise<ProviderProfileResponse> => {
    const response = await apicall.post<ProviderProfileResponse>("/providers/me", request);
    return response.data;
};

export const updateMyProviderProfile = async (
    request: UpdateProviderProfileRequest
): Promise<ProviderProfileResponse> => {
    const response = await apicall.put<ProviderProfileResponse>("/providers/me", request);
    return response.data;
};

export const getMyProviderServices = async (): Promise<ProviderServiceResponse[]> => {
    const response = await apicall.get<ProviderServiceResponse[]>("/providers/me/services");
    return response.data;
};

export const addProviderService = async (
    request: AddProviderServiceRequest
): Promise<ProviderServiceResponse> => {
    const response = await apicall.post<ProviderServiceResponse>("/providers/me/services", request);
    return response.data;
};

export const removeProviderService = async (serviceId: string): Promise<void> => {
    await apicall.delete(`/providers/me/services/${serviceId}`);
};

export const updateProviderAvailability = async (
    request: UpdateAvailabilityRequest
): Promise<ProviderProfileResponse> => {
    const response = await apicall.patch<ProviderProfileResponse>("/providers/me/availability", request);
    return response.data;
};

export const getProviderProfileById = async (id: string): Promise<ProviderProfileResponse> => {
    const response = await apicall.get<ProviderProfileResponse>(`/providers/${id}`);
    return response.data;
};

export const getProviderProfileByUserId = async (userId: string): Promise<ProviderProfileResponse> => {
    const response = await apicall.get<ProviderProfileResponse>(`/providers/user/${userId}`);
    return response.data;
};

// --- Custom React Query Hooks ---
