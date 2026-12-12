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
    createdAt: string;
    updatedAt: string;
    email?: string | null;
    username?: string | null;
    emailVerified?: boolean | null;
    phoneVerified?: boolean | null;
    isActive?: boolean | null;
    suspendedReason?: string | null;
    lastLoginAt?: string | null;
}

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
