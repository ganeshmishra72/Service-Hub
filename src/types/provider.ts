export type VerificationStatus = "VERIFIED" | "PENDING" | "REJECTED";

export interface CreateProviderProfileRequest {
    firstName: string;
    lastName: string;
    phone: string;
    profileImageUrl?: string;
    bio?: string;
}

export interface UpdateProviderProfileRequest {
    firstName?: string;
    lastName?: string;
    phone?: string;
    profileImageUrl?: string;
    bio?: string;
}

export interface AddProviderServiceRequest {
    serviceId: string; // UUID
}

export interface UpdateAvailabilityRequest {
    availability: boolean;
}

export interface ProviderServiceResponse {
    id: string; // UUID
    providerId: string; // UUID
    serviceId: string; // UUID
    createdAt?: string;
}

export interface ProviderProfileResponse {
    id: string; // UUID
    userId: string; // UUID
    firstName: string;
    lastName: string;
    phone: string;
    profileImageUrl?: string;
    bio?: string;
    verificationStatus: VerificationStatus;
    availability: boolean;
    createdAt: string; // LocalDateTime
    updatedAt: string; // LocalDateTime
    email?: string | null;
    username?: string | null;
    emailVerified?: boolean | null;
    isActive?: boolean | null;
}
