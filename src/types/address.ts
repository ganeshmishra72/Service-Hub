export type AddressType = "HOME" | "WORK" | "OTHER";

export interface AddressRequest {
    addressType: AddressType;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    /** Numeric string, 4-10 digits */
    pincode: string;
    latitude?: number;
    longitude?: number;
    isDefault: boolean;
}

export interface AddressResponse {
    id: string;
    userId: string;
    addressType: AddressType;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    pincode: string;
    latitude: number | null;
    longitude: number | null;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}
