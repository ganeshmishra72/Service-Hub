import apicall from "@/config/APIConfig";
import { AddressRequest, AddressResponse } from "@/types/address";

export const getMyAddresses = async (): Promise<AddressResponse[]> => {
    const response = await apicall.get<AddressResponse[]>("/addresses");
    return response.data;
};

export const addAddress = async (
    request: AddressRequest
): Promise<AddressResponse> => {
    const response = await apicall.post<AddressResponse>("/addresses", request);
    return response.data;
};

export const updateAddress = async (
    id: string,
    request: AddressRequest
): Promise<AddressResponse> => {
    const response = await apicall.put<AddressResponse>(`/addresses/${id}`, request);
    return response.data;
};

export const deleteAddress = async (id: string): Promise<void> => {
    await apicall.delete(`/addresses/${id}`);
};

export const setDefaultAddress = async (id: string): Promise<AddressResponse> => {
    const response = await apicall.patch<AddressResponse>(`/addresses/${id}/default`);
    return response.data;
};
