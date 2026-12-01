export interface CategoryResponse {
    id: string;
    name: string;
    description: string;
    iconUrl: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCategoryRequest {
    name: string;
    description?: string;
    iconUrl?: string;
}

export interface UpdateCategoryRequest {
    name?: string;
    description?: string;
    iconUrl?: string;
    isActive?: boolean;
}