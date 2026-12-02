import {
    getAllProfiles,
    // deleteMyAccount,
    getMyProfile,
    updateMyProfile,
    uploadProfileImage,
} from "@/service/CustomerService";
import { useHasValidAuthSession } from "@/lib/auth-session";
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
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: PROFILE_KEY,
        queryFn: getMyProfile,
        enabled: hasValidSession,
        retry: false,
    });
}

export const useAllCustomerProfiles = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["customerProfiles"],
        queryFn: getAllProfiles,
        enabled: hasValidSession,
        retry: 1,
        refetchOnWindowFocus: false,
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