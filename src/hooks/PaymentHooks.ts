import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  initiatePayment,
  confirmPayment,
  getPaymentByBooking,
  getCustomerPayments,
  getAllPaymentsAdmin,
  refundPayment,
  getGatewayPublicConfig,
  getCustomerInvoices,
  getAllInvoicesAdmin,
  getInvoiceByBooking,
  getAllRefundsAdmin,
  getCustomerRefunds,
  getAllCommissionsAdmin,
  getProviderVerifiedEarnings,
  InitiatePaymentData,
  ConfirmPaymentData,
} from "@/service/PaymentService";

export const useGatewayPublicConfig = () => {
  return useQuery({
    queryKey: ["payments", "config"],
    queryFn: getGatewayPublicConfig,
    staleTime: 5 * 60 * 1000,
  });
};

export const useInitiatePayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: InitiatePaymentData) => initiatePayment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
    },
  });
};

export const useConfirmPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ConfirmPaymentData }) => confirmPayment(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
};

export const usePaymentByBooking = (bookingId: string) => {
  return useQuery({
    queryKey: ["payments", "booking", bookingId],
    queryFn: () => getPaymentByBooking(bookingId),
    enabled: !!bookingId,
    retry: false,
  });
};

export const useCustomerPayments = () => {
  return useQuery({
    queryKey: ["payments", "customer"],
    queryFn: getCustomerPayments,
  });
};

export const useAdminPayments = () => {
  return useQuery({
    queryKey: ["payments", "admin"],
    queryFn: getAllPaymentsAdmin,
  });
};

export const useRefundPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { amount: number; reason?: string } }) =>
      refundPayment(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["refunds"] });
      qc.invalidateQueries({ queryKey: ["commissions"] });
      qc.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
};

export const useCustomerInvoices = () => {
  return useQuery({
    queryKey: ["invoices", "customer"],
    queryFn: getCustomerInvoices,
  });
};

export const useAdminInvoices = () => {
  return useQuery({
    queryKey: ["invoices", "admin"],
    queryFn: getAllInvoicesAdmin,
  });
};

export const useInvoiceByBooking = (bookingId: string | null) => {
  return useQuery({
    queryKey: ["invoices", "booking", bookingId],
    queryFn: () => getInvoiceByBooking(bookingId!),
    enabled: !!bookingId,
    retry: false,
  });
};

export const useAdminRefunds = () => {
  return useQuery({
    queryKey: ["refunds", "admin"],
    queryFn: getAllRefundsAdmin,
  });
};

export const useCustomerRefunds = () => {
  return useQuery({
    queryKey: ["refunds", "customer"],
    queryFn: getCustomerRefunds,
  });
};

export const useAdminCommissions = () => {
  return useQuery({
    queryKey: ["commissions", "admin"],
    queryFn: getAllCommissionsAdmin,
  });
};

export const useProviderVerifiedEarnings = () => {
  return useQuery({
    queryKey: ["payments", "provider", "earnings"],
    queryFn: getProviderVerifiedEarnings,
  });
};
