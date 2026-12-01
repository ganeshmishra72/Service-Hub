import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/store/AuthStore";
import {
    addAddress,
    deleteAddress,
    getMyAddresses,
    setDefaultAddress,
    updateAddress,
} from "@/service/AddressService";

export const useMyAddresses = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["addresses", "me"],
        queryFn: getMyAddresses,
        enabled: !!token,
        retry: 1,
    });
};

export const useAddAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: addAddress,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["addresses", "me"] });
        },
    });
};

export const useUpdateAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, request }: { id: string; request: Parameters<typeof updateAddress>[1] }) =>
            updateAddress(id, request),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["addresses", "me"] });
        },
    });
};

export const useDeleteAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteAddress,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["addresses", "me"] });
        },
    });
};

export const useSetDefaultAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: setDefaultAddress,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["addresses", "me"] });
        },
    });
};
