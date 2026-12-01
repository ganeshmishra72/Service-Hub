import apicall from "@/config/APIConfig";

export interface InitiatePaymentData {
  bookingId: string;
  providerId?: string;
  amount: number;
  currency?: string;
  paymentMethod: "UPI" | "CARD" | "WALLET" | "CASH";
  idempotencyKey?: string;
  customerName?: string;
  customerEmail?: string;
  providerName?: string;
  serviceName?: string;
  discountAmount?: number;
}

export interface PaymentData {
  id: string;
  bookingId: string;
  customerId: string;
  providerId?: string;
  amount: number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "PARTIALLY_REFUNDED" | "REFUNDED";
  paymentMethod: "UPI" | "CARD" | "WALLET" | "CASH";
  transactionId?: string;
  gatewayOrderId?: string;
  refundAmount?: number;
  refundReason?: string;
  failureReason?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  commissionAmount?: number;
  providerEarningAmount?: number;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  paymentId: string;
  bookingId: string;
  customerId: string;
  providerId?: string;
  customerName?: string;
  customerEmail?: string;
  providerName?: string;
  serviceName?: string;
  invoiceDate: string;
  serviceAmount: number;
  taxRatePercent: number;
  taxAmount: number;
  gstNumber?: string;
  discountAmount: number;
  finalAmount: number;
  currency: string;
  paymentMethod: string;
  transactionId?: string;
  paymentStatus: string;
  createdAt: string;
}

export interface RefundData {
  id: string;
  paymentId: string;
  bookingId: string;
  customerId: string;
  providerId?: string;
  amount: number;
  refundType: "FULL" | "PARTIAL";
  reason?: string;
  status: string;
  gatewayRefundId?: string;
  approvedBy?: string;
  processedAt?: string;
  createdAt: string;
}

export interface CommissionData {
  id: string;
  paymentId: string;
  bookingId: string;
  providerId?: string;
  grossAmount: number;
  commissionRatePercent: number;
  commissionAmount: number;
  providerNetAmount: number;
  status: string;
  createdAt: string;
}

export interface ProviderEarningSummaryData {
  providerId: string;
  totalGrossAmount: number;
  totalPlatformCommission: number;
  totalNetEarnings: number;
  transactionCount: number;
  earnings: {
    id: string;
    bookingId: string;
    paymentId: string;
    grossAmount: number;
    platformCommission: number;
    netEarning: number;
    status: string;
    createdAt: string;
  }[];
}

export interface GatewayConfigData {
  mode: string;
  keyId: string;
  currency: string;
  commissionRatePercent: number;
  taxRatePercent: number;
}

export const getGatewayPublicConfig = async (): Promise<GatewayConfigData> => {
  const response = await apicall.get<GatewayConfigData>("/payments/config");
  return response.data;
};

export const initiatePayment = async (data: InitiatePaymentData): Promise<PaymentData> => {
  const response = await apicall.post<PaymentData>("/payments/initiate", data);
  return response.data;
};

export interface ConfirmPaymentData {
  transactionId?: string;
  status?: "SUCCESS" | "FAILED";
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  razorpaySignature?: string;
  failureReason?: string;
  customerName?: string;
  customerEmail?: string;
  providerName?: string;
  serviceName?: string;
}

export const confirmPayment = async (
  id: string,
  data: ConfirmPaymentData
): Promise<PaymentData> => {
  const response = await apicall.post<PaymentData>(`/payments/${id}/confirm`, data);
  return response.data;
};

export const getPaymentByBooking = async (bookingId: string): Promise<PaymentData> => {
  const response = await apicall.get<PaymentData>(`/payments/booking/${bookingId}`);
  return response.data;
};

export const getCustomerPayments = async (): Promise<PaymentData[]> => {
  const response = await apicall.get<PaymentData[]>("/payments/customer");
  return response.data;
};

export const getAllPaymentsAdmin = async (): Promise<PaymentData[]> => {
  const response = await apicall.get<PaymentData[]>("/payments/admin");
  return response.data;
};

export const refundPayment = async (
  id: string,
  data: { amount: number; reason?: string }
): Promise<PaymentData> => {
  const response = await apicall.post<PaymentData>(`/payments/${id}/refund`, data);
  return response.data;
};

export const getCustomerInvoices = async (): Promise<InvoiceData[]> => {
  const response = await apicall.get<InvoiceData[]>("/payments/invoices/customer");
  return response.data;
};

export const getAllInvoicesAdmin = async (): Promise<InvoiceData[]> => {
  const response = await apicall.get<InvoiceData[]>("/payments/invoices/admin");
  return response.data;
};

export const getInvoiceByBooking = async (bookingId: string): Promise<InvoiceData> => {
  const response = await apicall.get<InvoiceData>(`/payments/invoices/booking/${bookingId}`);
  return response.data;
};

function triggerPdfDownload(blobData: Blob, filename: string) {
  const blob = new Blob([blobData], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export const downloadInvoicePdf = async (invoiceId: string, filename?: string): Promise<void> => {
  const response = await apicall.get<Blob>(`/payments/invoices/${invoiceId}/pdf`, {
    responseType: "blob",
  });
  triggerPdfDownload(response.data, filename || `servicehub-invoice-${invoiceId.slice(0, 8)}.pdf`);
};

export const downloadInvoicePdfByBooking = async (bookingId: string, filename?: string): Promise<void> => {
  const response = await apicall.get<Blob>(`/payments/invoices/booking/${bookingId}/pdf`, {
    responseType: "blob",
  });
  triggerPdfDownload(response.data, filename || `servicehub-invoice-${bookingId.slice(0, 8)}.pdf`);
};

export const getAllRefundsAdmin = async (): Promise<RefundData[]> => {
  const response = await apicall.get<RefundData[]>("/payments/refunds/admin");
  return response.data;
};

export const getCustomerRefunds = async (): Promise<RefundData[]> => {
  const response = await apicall.get<RefundData[]>("/payments/refunds/customer");
  return response.data;
};

export const getAllCommissionsAdmin = async (): Promise<CommissionData[]> => {
  const response = await apicall.get<CommissionData[]>("/payments/commissions/admin");
  return response.data;
};

export const getProviderVerifiedEarnings = async (): Promise<ProviderEarningSummaryData> => {
  const response = await apicall.get<ProviderEarningSummaryData>("/payments/provider/earnings");
  return response.data;
};
