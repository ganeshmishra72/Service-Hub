// types/admin.ts
import type { IconType } from "react-icons";

export type AdminBookingStatus =
  | "SEARCHING"
  | "ASSIGNED"
  | "ON_THE_WAY"
  | "ARRIVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface AdminBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAvatar?: string;
  customerRating: number;
  providerName: string | null;
  providerPhone: string | null;
  providerAvatar?: string;
  providerRating?: number;
  providerSpecialty?: string;
  serviceId: string;
  serviceName: string;
  category: string;
  location: {
    address: string;
    area: string;
    city: string;
    pincode: string;
  };
  status: AdminBookingStatus;
  baseAmount: number;
  extraMaterialsAmount: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  platformFee: number;
  providerPayout: number;
  paymentMethod: "UPI" | "CREDIT_CARD" | "NET_BANKING" | "CASH_ON_SERVICE";
  paymentStatus: "PAID" | "PENDING" | "REFUNDED" | "FAILED";
  scheduledTime: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  cancellationReason?: string;
  notes?: string;
}

export interface AdminKpi {
  id: string;
  label: string;
  value: string;
  numericValue: number;
  changePercent: number;
  isPositive: boolean;
  comparisonPeriod: string;
  hint: string;
  iconName: string;
  accentGradient: string;
  badgeColor: string;
}

export interface ProviderFleetStatus {
  totalRegistered: number;
  verifiedActive: number;
  onlineAvailable: number;
  busyOnJob: number;
  offline: number;
  pendingKyc: number;
  suspended: number;
}

export interface ProviderKycItem {
  id: string;
  providerName: string;
  phone: string;
  email: string;
  specialty: string;
  experienceYears: number;
  city: string;
  aadhaarNumber: string;
  panNumber: string;
  submittedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "UNDER_REVIEW";
  documents: {
    aadhaarFront: string;
    aadhaarBack: string;
    tradeLicense?: string;
    policeVerification?: string;
  };
}

export interface RevenueDataPoint {
  date: string;
  label: string;
  grossRevenue: number;
  netRevenue: number;
  refunds: number;
  bookingsCount: number;
}

export interface AdminComplaint {
  id: string;
  bookingId: string;
  customerName: string;
  providerName: string;
  category: "PRICING_DISPUTE" | "POOR_SERVICE" | "NO_SHOW" | "DAMAGE" | "SAFETY";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "INVESTIGATING" | "RESOLVED" | "DISMISSED";
  reportedAt: string;
  description: string;
  disputedAmount?: number;
}

export interface AdminActivityLog {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  target: string;
  timestamp: string;
  ipAddress: string;
  severity: "info" | "warning" | "error" | "success";
}
