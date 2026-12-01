export type NotificationType =
    | "BOOKING_CREATED"
    | "BOOKING_ASSIGNED"
    | "BOOKING_ACCEPTED"
    | "BOOKING_REJECTED"
    | "BOOKING_CANCELLED"
    | "PROVIDER_ON_THE_WAY"
    | "PROVIDER_ARRIVED"
    | "SERVICE_STARTED"
    | "BOOKING_COMPLETED"
    | "PAYMENT_SUCCESS"
    | "PAYMENT_FAILED"
    | "REVIEW_REMINDER"
    | "SYSTEM_ALERT";

export type NotificationChannel = "IN_APP" | "WEBSOCKET" | "EMAIL" | "SMS" | "PUSH";

export type NotificationStatus = "PENDING" | "SENT" | "FAILED";

export interface NotificationResponse {
    id: string;
    recipientId: string;
    bookingId: string | null;
    type: NotificationType;
    title: string;
    message: string;
    channel: NotificationChannel;
    status: NotificationStatus;
    isRead: boolean;
    createdAt: string;
    readAt: string | null;
}

export interface UnreadCountResponse {
    unreadCount: number;
}

/** Spring Data Page wrapper returned by the notification history endpoint. */
export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}
