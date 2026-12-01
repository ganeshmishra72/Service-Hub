import apicall from "@/config/APIConfig";
import {
    NotificationResponse,
    PageResponse,
    UnreadCountResponse,
} from "@/types/notification";

export const getMyNotifications = async (params?: {
    page?: number;
    size?: number;
    unreadOnly?: boolean;
}): Promise<PageResponse<NotificationResponse>> => {
    const response = await apicall.get<PageResponse<NotificationResponse>>(
        "/notifications",
        {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
                unreadOnly: params?.unreadOnly ?? false,
            },
        }
    );
    return response.data;
};

export const getUnreadCount = async (): Promise<UnreadCountResponse> => {
    const response = await apicall.get<UnreadCountResponse>("/notifications/unread-count");
    return response.data;
};

export const getNotificationById = async (
    id: string
): Promise<NotificationResponse> => {
    const response = await apicall.get<NotificationResponse>(`/notifications/${id}`);
    return response.data;
};

export const markNotificationAsRead = async (
    id: string
): Promise<NotificationResponse> => {
    const response = await apicall.patch<NotificationResponse>(`/notifications/${id}/read`);
    return response.data;
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
    await apicall.patch("/notifications/read-all");
};

export const deleteNotification = async (id: string): Promise<void> => {
    await apicall.delete(`/notifications/${id}`);
};
