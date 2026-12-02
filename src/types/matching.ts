export type MatchStatus =
    | "MATCHED"
    | "OFFERED"
    | "ACCEPTED"
    | "REJECTED"
    | "EXPIRED"
    | "CANCELLED";

export interface NearbyProviderResponse {
    providerId: string;
    distanceKm: number;
    matchScore: number;
    rank: number;
    estimatedArrivalMinutes: number;
    latitude?: number | null;
    longitude?: number | null;
}

export interface NearbyProvidersResponse {
    providers: NearbyProviderResponse[];
}

export interface MatchProviderRequest {
    serviceId?: string;
    customerLatitude?: number;
    customerLongitude?: number;
    radiusKm?: number;
}

export interface ProviderMatchResponse {
    id: string;
    bookingId: string;
    providerId: string;
    distanceKm: number;
    estimatedArrivalMinutes: number;
    matchScore: number;
    rank: number;
    status: MatchStatus;
    createdAt: string;
    updatedAt: string;
}

export interface MatchDecisionResponse {
    bookingId: string;
    match: ProviderMatchResponse;
    nextOfferedMatch: ProviderMatchResponse | null;
    noProviderAvailable: boolean;
}

export interface UpdateProviderLocationRequest {
    latitude: number;
    longitude: number;
}

export interface ProviderLocationResponse {
    providerId: string;
    latitude: number;
    longitude: number;
    isOnline: boolean;
    isAvailable: boolean;
    lastUpdatedAt: string;
}

export interface UpdateProviderAvailabilityRequest {
    online: boolean;
    available: boolean;
}

export interface ProviderAvailabilityResponse {
    providerId: string;
    isOnline: boolean;
    isAvailable: boolean;
    eligibleForMatching: boolean;
    lastUpdatedAt: string;
}

export interface TrackingResponse {
    providerId: string;
    latitude: number;
    longitude: number;
    distanceKm: number;
    estimatedArrivalMinutes: number;
    updatedAt: string;
}
