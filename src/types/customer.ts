export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface CustomerProfileResponseData {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    phone: string;
    profileImageUrl: string | null;
    bio: string | null;
    verificationStatus: VerificationStatus;
    createdAt: string;   // LocalDateTime arrives as an ISO string
    updatedAt: string;
}

// Match these to your Java DTOs
export interface CreateCustomerProfileRequestData {
    firstName: string;
    lastName: string;
    phone: string;
    bio?: string;
    profileImageUrl?: string;
}

export interface UpdateCustomerProfileRequestData {
    firstName?: string;
    lastName?: string;
    phone?: string;
    bio?: string;
    profileImageUrl?: string;
}