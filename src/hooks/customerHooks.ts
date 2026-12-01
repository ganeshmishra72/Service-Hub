import {
    getAllProfiles,
    // deleteMyAccount,
    getMyProfile,
    updateMyProfile,
    uploadProfileImage,
} from "@/service/CustomerService";
import { useAuthStore } from "@/store/AuthStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";

export const PROFILE_KEY = ["customer-profile"];

const errorMessage = (error: unknown, fallback: string) => {
    if (axios.isAxiosError(error)) {
        return (
            error.response?.data?.message ||
            error.response?.data?.error ||
            fallback
        );
    }
    return fallback;
};

// READ
export function useMyProfile() {
    return useQuery({
        queryKey: PROFILE_KEY,
        queryFn: getMyProfile,
        retry: false,
    });
}

export const useAllCustomerProfiles = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["customerProfiles"],
        queryFn: getAllProfiles,
        enabled: !!token,
        retry: 1,
        refetchOnWindowFocus: true,
    });
};

// UPDATE PROFILE
export function useUpdateProfile() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateMyProfile,
        onSuccess: (data) => {
            queryClient.setQueryData(PROFILE_KEY, data);
            toast.success("Profile updated successfully");
        },
        onError: (error) =>
            toast.error(errorMessage(error, "Update failed or network down")),
    });
}

// UPLOAD IMAGE
export function useUploadProfileImage() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId, file }: { userId: string; file: File }) =>
            uploadProfileImage(userId, file),
        onSuccess: (data) => {
            queryClient.setQueryData(PROFILE_KEY, data);
            toast.success("Profile image uploaded");
        },
        onError: (error) =>
            toast.error(errorMessage(error, "Image upload failed or network down")),
    });
}

// // DELETE ACCOUNT
// export function useDeleteAccount() {
//     const queryClient = useQueryClient();

//     return useMutation({
//         mutationFn: deleteMyAccount,
//         onSuccess: () => {
//             queryClient.clear();
//             toast.success("Account deleted");
//         },
//         onError: (error) =>
//             toast.error(errorMessage(error, "Delete failed or network down")),
//     });
// }