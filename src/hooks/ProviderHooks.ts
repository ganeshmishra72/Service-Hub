import { addProviderService, createMyProviderProfile, getAllProviders, getMyProviderProfile, getMyProviderServices, getProviderProfileById, removeProviderService, updateMyProviderProfile, updateProviderAvailability } from "@/service/ProviderService";
import { useAuthStore } from "@/store/AuthStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useProviderById = (id: string | null | undefined) => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["providers", id],
        queryFn: () => getProviderProfileById(id as string),
        enabled: !!token && !!id,
        retry: 1,
    });
};

export const useAllProviders = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["providers"],
        queryFn: getAllProviders,
        enabled: !!token,
        retry: 1,
        refetchOnWindowFocus: true,
    });
};

export const useMyProviderProfile = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["providerProfile", "me"],
        queryFn: getMyProviderProfile,
        enabled: !!token,
        retry: 1,
    });
};

export const useMyProviderServices = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["providerServices", "me"],
        queryFn: getMyProviderServices,
        enabled: !!token,
    });
};

export const useCreateProviderProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createMyProviderProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providers"] });
            queryClient.invalidateQueries({ queryKey: ["providerProfile", "me"] });
        },
    });
};

export const useUpdateProviderProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateMyProviderProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providers"] });
            queryClient.invalidateQueries({ queryKey: ["providerProfile", "me"] });
        },
    });
};

export const useAddProviderService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: addProviderService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providerServices", "me"] });
        },
    });
};

export const useRemoveProviderService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: removeProviderService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providerServices", "me"] });
        },
    });
};

export const useUpdateAvailability = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateProviderAvailability,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providers"] });
            queryClient.invalidateQueries({ queryKey: ["providerProfile", "me"] });
        },
    });
};
