import apicall from "@/config/APIConfig";
import { CategoryResponse, CreateCategoryRequest, UpdateCategoryRequest } from "@/types/Categoru";


export const getCategories = async (): Promise<CategoryResponse[]> => {
    const response = await apicall.get<CategoryResponse[]>("/categories");
    console.log("api call{}");
    console.log(response.data);


    return response.data;
};

export const getCategoryById = async (
    id: string
): Promise<CategoryResponse> => {
    const response = await apicall.get<CategoryResponse>(
        `/categories/${id}`
    );
    return response.data;
};

export const createCategory = async (
    request: CreateCategoryRequest
): Promise<CategoryResponse> => {
    const response = await apicall.post<CategoryResponse>(
        "/categories",
        request
    );
    return response.data;
};

export const updateCategory = async (
    id: string,
    request: UpdateCategoryRequest
): Promise<CategoryResponse> => {
    const response = await apicall.put<CategoryResponse>(
        `/categories/${id}`,
        request
    );
    return response.data;
};

export const deleteCategory = async (id: string): Promise<void> => {
    await apicall.delete(`/categories/${id}`);
};