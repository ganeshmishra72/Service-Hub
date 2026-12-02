import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHasValidAuthSession } from "@/lib/auth-session";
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
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["payments", "config"],
    queryFn: getGatewayPublicConfig,
    enabled: hasValidSession,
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
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["payments", "booking", bookingId],
    queryFn: () => getPaymentByBooking(bookingId),
    enabled: hasValidSession && !!bookingId,
    retry: false,
  });
};

export const useCustomerPayments = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["payments", "customer"],
    queryFn: getCustomerPayments,
    enabled: hasValidSession,
  });
};

export const useAdminPayments = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["payments", "admin"],
    queryFn: getAllPaymentsAdmin,
    enabled: hasValidSession,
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
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["invoices", "customer"],
    queryFn: getCustomerInvoices,
    enabled: hasValidSession,
  });
};

export const useAdminInvoices = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["invoices", "admin"],
    queryFn: getAllInvoicesAdmin,
    enabled: hasValidSession,
  });
};

export const useInvoiceByBooking = (bookingId: string | null) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["invoices", "booking", bookingId],
    queryFn: () => getInvoiceByBooking(bookingId!),
    enabled: hasValidSession && !!bookingId,
    retry: false,
  });
};

export const useAdminRefunds = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["refunds", "admin"],
    queryFn: getAllRefundsAdmin,
    enabled: hasValidSession,
  });
};

export const useCustomerRefunds = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["refunds", "customer"],
    queryFn: getCustomerRefunds,
    enabled: hasValidSession,
  });
};

export const useAdminCommissions = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["commissions", "admin"],
    queryFn: getAllCommissionsAdmin,
    enabled: hasValidSession,
  });
};

export const useProviderVerifiedEarnings = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["payments", "provider", "earnings"],
    queryFn: getProviderVerifiedEarnings,
    enabled: hasValidSession,
  });
};
