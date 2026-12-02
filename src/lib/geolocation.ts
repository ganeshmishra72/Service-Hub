export interface DetectedLocation {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
}

export interface ReverseGeocodedAddress {
  displayName: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
}

export class GeolocationDetectionError extends Error {
  code: "UNSUPPORTED" | "PERMISSION_DENIED" | "POSITION_UNAVAILABLE" | "TIMEOUT" | "INVALID_COORDS";

  constructor(
    code: "UNSUPPORTED" | "PERMISSION_DENIED" | "POSITION_UNAVAILABLE" | "TIMEOUT" | "INVALID_COORDS",
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

export function isValidLatitudeLongitude(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat === 0 && lng === 0) return false;
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Requests a fresh high-accuracy GPS position from the browser.
 * Rejects bogus (0, 0) positions and maps browser permission errors clearly.
 */
export function detectCurrentPosition(timeoutMs = 15000): Promise<DetectedLocation> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      reject(new GeolocationDetectionError("UNSUPPORTED", "Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (!isValidLatitudeLongitude(latitude, longitude)) {
          reject(
            new GeolocationDetectionError(
              "INVALID_COORDS",
              "Browser returned invalid coordinates. Please enter your address manually."
            )
          );
          return;
        }
        resolve({
          latitude,
          longitude,
          accuracyMeters: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new GeolocationDetectionError(
              "PERMISSION_DENIED",
              "Location permission was denied. Enable browser location access or enter your address manually."
            )
          );
        } else if (err.code === err.TIMEOUT) {
          reject(
            new GeolocationDetectionError(
              "TIMEOUT",
              "Location request timed out. Please try again or enter your address manually."
            )
          );
        } else {
          reject(
            new GeolocationDetectionError(
              "POSITION_UNAVAILABLE",
              "Current GPS position is unavailable. Please select a saved address or enter it manually."
            )
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 0,
      }
    );
  });
}

/**
 * Reverse geocodes coordinates using OpenStreetMap Nominatim (no API key required).
 * Returns null gracefully if offline or rate-limited so address forms remain usable.
 */
export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number
): Promise<ReverseGeocodedAddress | null> {
  if (!isValidLatitudeLongitude(latitude, longitude)) return null;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      latitude
    )}&lon=${encodeURIComponent(longitude)}&addressdetails=1`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    window.clearTimeout(timer);

    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address || {};

    const streetParts = [
      addr.house_number,
      addr.road || addr.residential || addr.neighbourhood || addr.suburb,
    ].filter(Boolean);

    const city =
      addr.city || addr.town || addr.village || addr.state_district || addr.county || "";
    const state = addr.state || "";
    const pincode = (addr.postcode || "").replace(/[^0-9]/g, "").slice(0, 10);

    return {
      displayName: data?.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
      addressLine1:
        streetParts.join(", ") ||
        addr.suburb ||
        addr.neighbourhood ||
        city ||
        "",
      city,
      state,
      pincode,
    };
  } catch {
    return null;
  }
}
