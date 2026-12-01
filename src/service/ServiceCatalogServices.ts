

// --- API Functions ---

import apicall from "@/config/APIConfig";
import { CategoryResponse } from "@/types/Categoru";
import { CreateServiceRequest, ServiceResponse, UpdateServiceRequest } from "@/types/service";

export const getServices = async (categoryName?: string, categoryId?: string): Promise<ServiceResponse[]> => {
    const params = new URLSearchParams();
    if (categoryId) params.append("categoryId", categoryId);
    else if (categoryName && categoryName !== "ALL") params.append("category", categoryName);

    const response = await apicall.get<ServiceResponse[]>(`/services?${params.toString()}`);
    return response.data;
};

export const createService = async (request: CreateServiceRequest): Promise<ServiceResponse> => {
    const response = await apicall.post<ServiceResponse>("/services", request);
    return response.data;
};

export const updateService = async ({ id, data }: { id: string; data: UpdateServiceRequest }): Promise<ServiceResponse> => {
    const response = await apicall.put<ServiceResponse>(`/services/${id}`, data);
    return response.data;
};

export const deleteService = async (id: string): Promise<void> => {
    await apicall.delete(`/services/${id}`);
};

export const getCategories = async (): Promise<CategoryResponse[]> => {
    const response = await apicall.get<CategoryResponse[]>("/categories");
    return response.data;
};

// --- Custom Hooks ---
