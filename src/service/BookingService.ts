import apicall from "@/config/APIConfig";
import {
    BookingResponse,
    BookingStatusHistoryResponse,
    CancelBookingRequest,
    CreateBookingRequest,
} from "@/types/booking";

// --- Customer bookings ---

export const createBooking = async (
    request: CreateBookingRequest
): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>("/bookings", request);
    return response.data;
};

export const getMyBookings = async (): Promise<BookingResponse[]> => {
    const response = await apicall.get<BookingResponse[]>("/bookings");
    return response.data;
};

export const getBookingById = async (id: string): Promise<BookingResponse> => {
    const response = await apicall.get<BookingResponse>(`/bookings/${id}`);
    return response.data;
};

export const cancelBooking = async (
    id: string,
    request?: CancelBookingRequest
): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(
        `/bookings/${id}/cancel`,
        request ?? {}
    );
    return response.data;
};

export const getBookingHistory = async (
    id: string
): Promise<BookingStatusHistoryResponse[]> => {
    const response = await apicall.get<BookingStatusHistoryResponse[]>(
        `/bookings/${id}/history`
    );
    return response.data;
};

// --- Provider bookings ---

export const getProviderBookings = async (): Promise<BookingResponse[]> => {
    const response = await apicall.get<BookingResponse[]>("/provider/bookings");
    return response.data;
};

export const acceptBooking = async (id: string): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(`/bookings/${id}/accept`);
    return response.data;
};

export const rejectBooking = async (
    id: string,
    request?: CancelBookingRequest
): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(
        `/bookings/${id}/reject`,
        request ?? {}
    );
    return response.data;
};

export const markBookingOnTheWay = async (id: string): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(`/bookings/${id}/on-the-way`);
    return response.data;
};

export const markBookingArrived = async (id: string): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(`/bookings/${id}/arrived`);
    return response.data;
};

export const startBooking = async (id: string): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(`/bookings/${id}/start`);
    return response.data;
};

export const completeBooking = async (
    id: string,
    finalPrice?: number
): Promise<BookingResponse> => {
    const response = await apicall.post<BookingResponse>(
        `/bookings/${id}/complete`,
        null,
        { params: finalPrice !== undefined ? { finalPrice } : {} }
    );
    return response.data;
};

// --- Provider analytics ---

export interface ProviderEarningsResponse {
    totalEarnings: number;
    currentPeriodEarnings: number;
    previousPeriodEarnings: number;
    pendingPayments: number;
    settledPayments: number;
}

export interface ProviderPerformanceResponse {
    totalAssigned: number;
    totalCompleted: number;
    totalCancelled: number;
    completionRate: number;
    averageRating: number;
}

export const getProviderEarnings = async (): Promise<ProviderEarningsResponse> => {
    const response = await apicall.get<ProviderEarningsResponse>("/provider/analytics/earnings");
    return response.data;
};

export const getProviderPerformance = async (): Promise<ProviderPerformanceResponse> => {
    const response = await apicall.get<ProviderPerformanceResponse>("/provider/analytics/performance");
    return response.data;
};
