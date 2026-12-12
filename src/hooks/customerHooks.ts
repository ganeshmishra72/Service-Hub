import {
    getAllProfiles,
    getMyProfile,
    updateMyProfile,
    uploadProfileImage,
} from "@/service/CustomerService";
import { extractAuthErrorMessage } from "@/lib/auth-errors";
import { useHasValidAuthSession } from "@/lib/auth-session";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const PROFILE_KEY = ["customer-profile"];

// READ
export function useMyProfile() {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: PROFILE_KEY,
        queryFn: getMyProfile,
        enabled: hasValidSession,
    });
}

export const useAllCustomerProfiles = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["customerProfiles"],
        queryFn: getAllProfiles,
        enabled: hasValidSession,
    });
};

// UPDATE PROFILE
export function useUpdateProfile() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateMyProfile,
        onSuccess: (data) => {
            queryClient.setQueryData(PROFILE_KEY, data);
            queryClient.invalidateQueries({ queryKey: ["customerProfiles"] });
            toast.success("Profile updated successfully");
        },
        onError: (error) =>
            toast.error(extractAuthErrorMessage(error, "Update failed. Please check your profile details.")),
    });
}

// UPLOAD IMAGE (authenticated self-service endpoint /me/profile-image)
export function useUploadProfileImage() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId, file }: { userId?: string; file: File }) =>
            userId ? uploadProfileImage(userId, file) : uploadProfileImage(file),
        onSuccess: (data) => {
            queryClient.setQueryData(PROFILE_KEY, data);
            queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
            queryClient.invalidateQueries({ queryKey: ["customerProfiles"] });
            toast.success("Profile image uploaded");
        },
        onError: (error) =>
            toast.error(extractAuthErrorMessage(error, "Image upload failed. Please try again.")),
    });
}
