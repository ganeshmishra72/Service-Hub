import { createCategory, deleteCategory, getCategories, updateCategory } from "@/service/CategoryService";
import { useAuthStore } from "@/store/AuthStore";
import { CreateCategoryRequest, UpdateCategoryRequest } from "@/types/Categoru";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";

export const useCategories = () => {
    return useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        staleTime: 300_000,
        retry: 1,
        refetchOnWindowFocus: false,
    });
};

export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (request: CreateCategoryRequest) =>
            createCategory(request),

        onSuccess: (response) => {
            queryClient.invalidateQueries({
                queryKey: ["categories"],
            });

            toast.success("Category created successfully");
        },

        onError: (error) => {
            console.error("Create Category Error:", error);

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Failed to create category"
                );
            } else {
                toast.error("Something went wrong");
            }
        },
    });
};

export const useUpdateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            request,
        }: {
            id: string;
            request: UpdateCategoryRequest;
        }) => updateCategory(id, request),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["categories"],
            });

            toast.success("Category updated successfully");
        },

        onError: (error) => {
            console.error("Update Category Error:", error);

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Failed to update category"
                );
            } else {
                toast.error("Something went wrong");
            }
        },
    });
};

export const useDeleteCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteCategory(id),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["categories"],
            });

            toast.success("Category deleted successfully");
        },

        onError: (error) => {
            console.error("Delete Category Error:", error);

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Failed to delete category"
                );
            } else {
                toast.error("Something went wrong");
            }
        },
    });
};