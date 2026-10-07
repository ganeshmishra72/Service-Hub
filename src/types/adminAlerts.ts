// types/adminAlerts.ts
export type AlertSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "WARNING" | "INFO";

export type AlertCategory =
  | "KYC_PENDING"
  | "PAYMENT_FAILED"
  | "CUSTOMER_COMPLAINT"
  | "CANCELLATION_SPIKE"
  | "PROVIDER_DISPUTE"
  | "REFUND_REQUEST"
  | "SYSTEM_WARNING";

export interface AdminAlertItem {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  description: string;
  timestamp: string;
  timeAgo: string;
  targetId?: string; // e.g. bookingId, providerId, paymentId
  targetName?: string;
  actionLabel: string;
  actionRoute?: string;
  actionType: "NAVIGATE" | "MODAL" | "RETRY" | "RESOLVE";
  status: "UNREAD" | "READ" | "RESOLVED" | "DISMISSED";
}
