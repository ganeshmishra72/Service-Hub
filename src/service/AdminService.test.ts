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
  createServicePricing,
  getAdminBookingById,
  getAllBookingsAdmin,
  getReviewReports,
  getServicePricing,
  hideReview,
  publishReview,
  resolveReviewReport,
  updateProviderVerification,
  updateServicePricing,
} from "./AdminService";

beforeEach(() => {
  vi.clearAllMocks();
  mockApicall.get.mockResolvedValue({ data: [] });
  mockApicall.post.mockResolvedValue({ data: {} });
  mockApicall.put.mockResolvedValue({ data: {} });
  mockApicall.patch.mockResolvedValue({ data: {} });
});

describe("AdminService contracts", () => {
  it("lists all bookings for oversight", async () => {
    await getAllBookingsAdmin();
    expect(mockApicall.get).toHaveBeenCalledWith("/admin/bookings");
    await getAdminBookingById("b1");
    expect(mockApicall.get).toHaveBeenCalledWith("/admin/bookings/b1");
  });

  it("updates provider verification status", async () => {
    await updateProviderVerification("p1", "VERIFIED");
    expect(mockApicall.patch).toHaveBeenCalledWith("/admin/providers/p1/verification", {
      status: "VERIFIED",
    });
  });

  it("moderates reviews with query params and role-guarded paths", async () => {
    await getReviewReports("PENDING");
    expect(mockApicall.get).toHaveBeenCalledWith("/admin/review-reports", {
      params: { status: "PENDING" },
    });
    await hideReview("r1");
    expect(mockApicall.patch).toHaveBeenCalledWith("/admin/reviews/r1/hide");
    await publishReview("r1");
    expect(mockApicall.patch).toHaveBeenCalledWith("/admin/reviews/r1/publish");
    await resolveReviewReport("rep1", "ACTION_TAKEN");
    expect(mockApicall.patch).toHaveBeenCalledWith("/admin/review-reports/rep1", {
      status: "ACTION_TAKEN",
    });
  });

  it("manages per-service pricing", async () => {
    await getServicePricing("svc1");
    expect(mockApicall.get).toHaveBeenCalledWith("/services/svc1/pricing");
    const request = { minPrice: 100, maxPrice: 500, priceUnit: "FIXED" as const };
    await createServicePricing("svc1", request);
    expect(mockApicall.post).toHaveBeenCalledWith("/services/svc1/pricing", request);
    await updateServicePricing("svc1", { ...request, isActive: false });
    expect(mockApicall.put).toHaveBeenCalledWith(
      "/services/svc1/pricing",
      expect.objectContaining({ isActive: false })
    );
  });
});
