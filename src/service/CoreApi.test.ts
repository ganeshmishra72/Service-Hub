import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockApicall } = vi.hoisted(() => ({
  mockApicall: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/config/APIConfig", () => ({ default: mockApicall }));

import { addAddress, deleteAddress, getMyAddresses, setDefaultAddress } from "./AddressService";
import { findNearbyProviders, getBookingTracking } from "./MatchingService";
import { getUnreadCount, markAllNotificationsAsRead } from "./NotificationService";
import { createReview, getProviderRating } from "./ReviewService";

beforeEach(() => {
  vi.clearAllMocks();
  mockApicall.get.mockResolvedValue({ data: {} });
  mockApicall.post.mockResolvedValue({ data: {} });
  mockApicall.patch.mockResolvedValue({ data: {} });
  mockApicall.delete.mockResolvedValue({ data: {} });
});

describe("core API contracts", () => {
  it("manages addresses", async () => {
    await getMyAddresses();
    expect(mockApicall.get).toHaveBeenCalledWith("/addresses");
    await addAddress({
      addressType: "HOME",
      addressLine1: "Flat 1",
      city: "Pune",
      state: "MH",
      pincode: "411001",
      isDefault: true,
    });
    expect(mockApicall.post).toHaveBeenCalledWith(
      "/addresses",
      expect.objectContaining({ pincode: "411001" })
    );
    await setDefaultAddress("a1");
    expect(mockApicall.patch).toHaveBeenCalledWith("/addresses/a1/default");
    await deleteAddress("a1");
    expect(mockApicall.delete).toHaveBeenCalledWith("/addresses/a1");
  });

  it("discovers nearby providers with query params", async () => {
    await findNearbyProviders({
      latitude: 18.52,
      longitude: 73.85,
      serviceId: "svc",
      radius: 5,
    });
    expect(mockApicall.get).toHaveBeenCalledWith("/matching/providers/nearby", {
      params: { latitude: 18.52, longitude: 73.85, serviceId: "svc", radius: 5 },
    });
  });

  it("tracks a booking", async () => {
    await getBookingTracking("b1");
    expect(mockApicall.get).toHaveBeenCalledWith("/matching/bookings/b1/tracking");
  });

  it("reads notifications", async () => {
    await getUnreadCount();
    expect(mockApicall.get).toHaveBeenCalledWith("/notifications/unread-count");
    await markAllNotificationsAsRead();
    expect(mockApicall.patch).toHaveBeenCalledWith("/notifications/read-all");
  });

  it("creates reviews and reads provider ratings", async () => {
    await createReview({ bookingId: "b1", rating: 5, comment: "Great" });
    expect(mockApicall.post).toHaveBeenCalledWith(
      "/reviews",
      expect.objectContaining({ bookingId: "b1", rating: 5 })
    );
    await getProviderRating("p1");
    expect(mockApicall.get).toHaveBeenCalledWith("/providers/p1/rating");
  });
});
