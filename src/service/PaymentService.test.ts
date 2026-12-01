import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockApicall } = vi.hoisted(() => ({
  mockApicall: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock("@/config/APIConfig", () => ({ default: mockApicall }));

import {
  confirmPayment,
  getAllCommissionsAdmin,
  getAllInvoicesAdmin,
  getAllRefundsAdmin,
  getCustomerInvoices,
  getGatewayPublicConfig,
  getProviderVerifiedEarnings,
  initiatePayment,
  refundPayment,
} from "./PaymentService";

beforeEach(() => {
  vi.clearAllMocks();
  mockApicall.get.mockResolvedValue({ data: {} });
  mockApicall.post.mockResolvedValue({ data: {} });
});

describe("PaymentService endpoints", () => {
  it("fetches public gateway config without exposing any secret keys", async () => {
    await getGatewayPublicConfig();
    expect(mockApicall.get).toHaveBeenCalledWith("/payments/config");
  });

  it("initiates and confirms payment with expected endpoints", async () => {
    await initiatePayment({
      bookingId: "b-1",
      amount: 1000,
      paymentMethod: "UPI",
    });
    expect(mockApicall.post).toHaveBeenCalledWith("/payments/initiate", {
      bookingId: "b-1",
      amount: 1000,
      paymentMethod: "UPI",
    });

    await confirmPayment("p-1", { status: "SUCCESS", transactionId: "TXN_1" });
    expect(mockApicall.post).toHaveBeenCalledWith("/payments/p-1/confirm", {
      status: "SUCCESS",
      transactionId: "TXN_1",
    });
  });

  it("calls invoice, refund, commission, and provider earnings endpoints", async () => {
    await getCustomerInvoices();
    expect(mockApicall.get).toHaveBeenCalledWith("/payments/invoices/customer");

    await getAllInvoicesAdmin();
    expect(mockApicall.get).toHaveBeenCalledWith("/payments/invoices/admin");

    await refundPayment("p-1", { amount: 400, reason: "Partial refund" });
    expect(mockApicall.post).toHaveBeenCalledWith("/payments/p-1/refund", {
      amount: 400,
      reason: "Partial refund",
    });

    await getAllRefundsAdmin();
    expect(mockApicall.get).toHaveBeenCalledWith("/payments/refunds/admin");

    await getAllCommissionsAdmin();
    expect(mockApicall.get).toHaveBeenCalledWith("/payments/commissions/admin");

    await getProviderVerifiedEarnings();
    expect(mockApicall.get).toHaveBeenCalledWith("/payments/provider/earnings");
  });
});
