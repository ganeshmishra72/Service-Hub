import apicall from "@/config/APIConfig";
import {
    MatchDecisionResponse,
    MatchProviderRequest,
    NearbyProvidersResponse,
    ProviderAvailabilityResponse,
    ProviderLocationResponse,
    ProviderMatchResponse,
    TrackingResponse,
    UpdateProviderAvailabilityRequest,
    UpdateProviderLocationRequest,
} from "@/types/matching";

export const findNearbyProviders = async (
    params: {
        latitude: number;
        longitude: number;
        serviceId: string;
        radius?: number;
    },
    signal?: AbortSignal
): Promise<NearbyProvidersResponse> => {
    const response = await apicall.get<NearbyProvidersResponse>(
        "/matching/providers/nearby",
        {
            params: {
                latitude: params.latitude,
                longitude: params.longitude,
                serviceId: params.serviceId,
                ...(params.radius !== undefined ? { radius: params.radius } : {}),
            },
            ...(signal ? { signal } : {}),
        }
    );
    return response.data;
};

export const matchBooking = async (
    bookingId: string,
    request?: MatchProviderRequest
): Promise<ProviderMatchResponse[]> => {
    const response = await apicall.post<ProviderMatchResponse[]>(
        `/matching/bookings/${bookingId}/match`,
        request ?? {}
    );
    return response.data;
};

export const acceptMatch = async (matchId: string): Promise<MatchDecisionResponse> => {
    const response = await apicall.post<MatchDecisionResponse>(
        `/matching/matches/${matchId}/accept`
    );
    return response.data;
};

export const rejectMatch = async (matchId: string): Promise<MatchDecisionResponse> => {
    const response = await apicall.post<MatchDecisionResponse>(
        `/matching/matches/${matchId}/reject`
    );
    return response.data;
};

export const getBookingTracking = async (
    bookingId: string
): Promise<TrackingResponse> => {
    const response = await apicall.get<TrackingResponse>(
        `/matching/bookings/${bookingId}/tracking`
    );
    return response.data;
};

export const updateProviderLocation = async (
    request: UpdateProviderLocationRequest
): Promise<ProviderLocationResponse> => {
    const response = await apicall.patch<ProviderLocationResponse>(
        "/providers/me/location",
        request
    );
    return response.data;
};

export const getProviderLocation = async (): Promise<ProviderLocationResponse> => {
    const response = await apicall.get<ProviderLocationResponse>("/providers/me/location");
    return response.data;
};

export const updateProviderMatchingAvailability = async (
    request: UpdateProviderAvailabilityRequest
): Promise<ProviderAvailabilityResponse> => {
    const response = await apicall.patch<ProviderAvailabilityResponse>(
        "/providers/me/availability",
        request
    );
    return response.data;
};

export const getProviderMatchingAvailability =
    async (): Promise<ProviderAvailabilityResponse> => {
        const response = await apicall.get<ProviderAvailabilityResponse>(
            "/providers/me/availability"
        );
        return response.data;
    };
