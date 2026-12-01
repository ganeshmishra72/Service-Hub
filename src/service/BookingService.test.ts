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

import {
  acceptBooking,
  cancelBooking,
  completeBooking,
  createBooking,
  getBookingById,
  getBookingHistory,
  getMyBookings,
  getProviderBookings,
  markBookingArrived,
  markBookingOnTheWay,
  rejectBooking,
  startBooking,
} from "./BookingService";

beforeEach(() => {
  vi.clearAllMocks();
  mockApicall.get.mockResolvedValue({ data: [] });
  mockApicall.post.mockResolvedValue({ data: {} });
});

describe("BookingService endpoints", () => {
  it("creates a booking with POST /bookings", async () => {
    const request = {
      serviceId: "svc-id",
      addressId: "addr-id",
      scheduledAt: "2026-01-01T10:00:00.000Z",
      problemDescription: "Leak",
    };
    await createBooking(request);
    expect(mockApicall.post).toHaveBeenCalledWith("/bookings", request);
  });

  it("lists customer and provider bookings", async () => {
    await getMyBookings();
    expect(mockApicall.get).toHaveBeenCalledWith("/bookings");
    await getProviderBookings();
    expect(mockApicall.get).toHaveBeenCalledWith("/provider/bookings");
  });

  it("fetches booking details and history", async () => {
    await getBookingById("b1");
    expect(mockApicall.get).toHaveBeenCalledWith("/bookings/b1");
    await getBookingHistory("b1");
    expect(mockApicall.get).toHaveBeenCalledWith("/bookings/b1/history");
  });

  it("cancels with an optional reason body", async () => {
    await cancelBooking("b1", { reason: "Changed plans" });
    expect(mockApicall.post).toHaveBeenCalledWith("/bookings/b1/cancel", {
      reason: "Changed plans",
    });
  });

  it("drives the provider status transitions", async () => {
    await acceptBooking("b1");
    await rejectBooking("b1", { reason: "Too far" });
    await markBookingOnTheWay("b1");
    await markBookingArrived("b1");
    await startBooking("b1");
    await completeBooking("b1", 450);
    const urls = mockApicall.post.mock.calls.map((call) => call[0]);
    expect(urls).toEqual([
      "/bookings/b1/accept",
      "/bookings/b1/reject",
      "/bookings/b1/on-the-way",
      "/bookings/b1/arrived",
      "/bookings/b1/start",
      "/bookings/b1/complete",
    ]);
    expect(mockApicall.post).toHaveBeenCalledWith("/bookings/b1/complete", null, {
      params: { finalPrice: 450 },
    });
  });
});
