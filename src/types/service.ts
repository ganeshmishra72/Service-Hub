export interface CreateServiceRequest {
    categoryId: string; // UUID
    name: string;
    description?: string;
    basePrice: number;
    estimatedDurationMinutes: number;
}

export interface UpdateServiceRequest {
    categoryId?: string;
    name?: string;
    description?: string;
    basePrice?: number;
    estimatedDurationMinutes?: number;
    isActive?: boolean;
}

export interface ServiceResponse {
    minPrice: number;
    id: string; // UUID
    categoryId: string; // UUID
    categoryName: string;
    name: string;
    description: string;
    basePrice: number;
    estimatedDurationMinutes: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CategoryResponse {
    id: string;
    name: string;
}
