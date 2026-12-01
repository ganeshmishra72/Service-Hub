import { getCategories } from "@/service/CategoryService";
import { createService, deleteService, getServices, updateService } from "@/service/ServiceCatalogServices";
import { useAuthStore } from "@/store/AuthStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useServices = (categoryName?: string, categoryId?: string) => {
    return useQuery({
        queryKey: ["services", { categoryName, categoryId }],
        queryFn: () => getServices(categoryName, categoryId),
        staleTime: 300_000,
        retry: 1,
        refetchOnWindowFocus: false,
    });
};

export const useCategories = () => {
    return useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        staleTime: 300_000,
        retry: 1,
        refetchOnWindowFocus: false,
    });
};

export const useCreateService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
        },
    });
};

export const useUpdateService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
        },
    });
};

export const useDeleteService = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
        },
    });
};

/** Resolve a funnel serviceId to its live catalog entry (null when unknown). */
export const useFunnelService = (serviceId: string | null | undefined) => {
    const servicesQuery = useServices();
    const list = Array.isArray(servicesQuery.data) ? servicesQuery.data : [];
    const service = serviceId ? list.find((s) => String(s.id) === serviceId) ?? null : null;
    return { service, isLoading: servicesQuery.isLoading };
};