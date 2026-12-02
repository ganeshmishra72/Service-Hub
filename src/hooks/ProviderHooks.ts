import { addProviderService, createMyProviderProfile, getAllProviders, getMyProviderProfile, getMyProviderServices, getProviderProfileById, removeProviderService, updateMyProviderProfile, updateProviderAvailability } from "@/service/ProviderService";
import { useHasValidAuthSession } from "@/lib/auth-session";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useProviderById = (id: string | null | undefined) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["providers", id],
        queryFn: () => getProviderProfileById(id as string),
        enabled: hasValidSession && !!id,
        retry: 1,
    });
};

export const useAllProviders = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["providers"],
        queryFn: getAllProviders,
        enabled: hasValidSession,
        retry: 1,
        refetchOnWindowFocus: false,
    });
};

export const useMyProviderProfile = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["providerProfile", "me"],
        queryFn: getMyProviderProfile,
        enabled: hasValidSession,
        retry: 1,
    });
};

export const useMyProviderServices = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["providerServices", "me"],
        queryFn: getMyProviderServices,
        enabled: hasValidSession,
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
