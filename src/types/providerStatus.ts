// types/providerStatus.ts
import type { IconType } from "react-icons";
import {
  FiBell,
  FiCheckCircle,
  FiCreditCard,
  FiFileText,
  FiMapPin,
  FiNavigation,
  FiPlay,
  FiSettings,
  FiTool,
  FiUserCheck,
} from "react-icons/fi";

export type ProviderJobStatusKey =
  | "NEW_REQUEST"
  | "ACCEPTED"
  | "ON_THE_WAY"
  | "ARRIVED"
  | "SERVICE_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "INVOICE_GENERATED"
  | "PAYMENT_COMPLETED";

export interface StatusStepInfo {
  key: ProviderJobStatusKey;
  stepNumber: number;
  label: string;
  shortLabel: string;
  description: string;
  icon: IconType;
  colorScheme: {
    bgLight: string;
    textLight: string;
    borderLight: string;
    bgDark: string;
    textDark: string;
    borderDark: string;
    badgeClass: string;
    dotColor: string;
    gradient: string;
  };
  defaultTimestamp: string;
  defaultNote: string;
  allowedActions: string[];
}

export const PROVIDER_STATUS_FLOW: StatusStepInfo[] = [
  {
    key: "NEW_REQUEST",
    stepNumber: 1,
    label: "New Request",
    shortLabel: "New",
    description: "Customer has submitted a service request matching your skills & location.",
    icon: FiBell,
    colorScheme: {
      bgLight: "bg-blue-50",
      textLight: "text-blue-700",
      borderLight: "border-blue-200",
      bgDark: "dark:bg-blue-950/40",
      textDark: "dark:text-blue-300",
      borderDark: "dark:border-blue-800/60",
      badgeClass: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
      dotColor: "bg-blue-500",
      gradient: "from-blue-500 to-indigo-600",
    },
    defaultTimestamp: "10:15 AM",
    defaultNote: "Received request from Rajesh Kumar (1.4 km away)",
    allowedActions: ["Accept Request", "Decline Request"],
  },
  {
    key: "ACCEPTED",
    stepNumber: 2,
    label: "Accepted",
    shortLabel: "Accepted",
    description: "Job confirmed and reserved in your schedule. Customer notified.",
    icon: FiUserCheck,
    colorScheme: {
      bgLight: "bg-indigo-50",
      textLight: "text-indigo-700",
      borderLight: "border-indigo-200",
      bgDark: "dark:bg-indigo-950/40",
      textDark: "dark:text-indigo-300",
      borderDark: "dark:border-indigo-800/60",
      badgeClass: "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
      dotColor: "bg-indigo-500",
      gradient: "from-indigo-500 to-violet-600",
    },
    defaultTimestamp: "10:17 AM",
    defaultNote: "Job accepted. Preparation checklist ready.",
    allowedActions: ["Start Trip", "Call Customer", "View Map"],
  },
  {
    key: "ON_THE_WAY",
    stepNumber: 3,
    label: "On the Way",
    shortLabel: "En Route",
    description: "Provider is navigating to the customer location. Live GPS sharing active.",
    icon: FiNavigation,
    colorScheme: {
      bgLight: "bg-sky-50",
      textLight: "text-sky-700",
      borderLight: "border-sky-200",
      bgDark: "dark:bg-sky-950/40",
      textDark: "dark:text-sky-300",
      borderDark: "dark:border-sky-800/60",
      badgeClass: "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
      dotColor: "bg-sky-500",
      gradient: "from-sky-500 to-blue-600",
    },
    defaultTimestamp: "10:22 AM",
    defaultNote: "En route via Hinjewadi Main Rd (ETA 9 mins)",
    allowedActions: ["Open GPS Navigation", "Mark Arrived", "Send Delay Alert"],
  },
  {
    key: "ARRIVED",
    stepNumber: 4,
    label: "Arrived",
    shortLabel: "Arrived",
    description: "Arrived at customer premises. Awaiting door access and initial inspection.",
    icon: FiMapPin,
    colorScheme: {
      bgLight: "bg-amber-50",
      textLight: "text-amber-700",
      borderLight: "border-amber-200",
      bgDark: "dark:bg-amber-950/40",
      textDark: "dark:text-amber-300",
      borderDark: "dark:border-amber-800/60",
      badgeClass: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
      dotColor: "bg-amber-500",
      gradient: "from-amber-500 to-yellow-600",
    },
    defaultTimestamp: "10:32 AM",
    defaultNote: "Arrived at Marvel Orchid Flat 402",
    allowedActions: ["Start Pre-service Inspection", "Take Before Photos", "Ring Doorbell"],
  },
  {
    key: "SERVICE_STARTED",
    stepNumber: 5,
    label: "Service Started",
    shortLabel: "Started",
    description: "Inspection completed, work scope verified, and service officially started.",
    icon: FiPlay,
    colorScheme: {
      bgLight: "bg-violet-50",
      textLight: "text-violet-700",
      borderLight: "border-violet-200",
      bgDark: "dark:bg-violet-950/40",
      textDark: "dark:text-violet-300",
      borderDark: "dark:border-violet-800/60",
      badgeClass: "bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
      dotColor: "bg-violet-500",
      gradient: "from-violet-500 to-purple-600",
    },
    defaultTimestamp: "10:38 AM",
    defaultNote: "Pre-service photos captured. AC indoor unit dismantled.",
    allowedActions: ["Add Materials / Parts", "Log Work Progress", "Pause Timer"],
  },
  {
    key: "IN_PROGRESS",
    stepNumber: 6,
    label: "In Progress",
    shortLabel: "Progress",
    description: "Active technical service execution, repairs, parts replacement, and quality testing.",
    icon: FiTool,
    colorScheme: {
      bgLight: "bg-orange-50",
      textLight: "text-orange-700",
      borderLight: "border-orange-200",
      bgDark: "dark:bg-orange-950/40",
      textDark: "dark:text-orange-300",
      borderDark: "dark:border-orange-800/60",
      badgeClass: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
      dotColor: "bg-orange-500",
      gradient: "from-orange-500 to-amber-600",
    },
    defaultTimestamp: "10:55 AM",
    defaultNote: "Deep jet pump cleaning completed. Replacing drain pipe filter.",
    allowedActions: ["Upload After Photos", "Add Additional Charges", "Request Inspection"],
  },
  {
    key: "COMPLETED",
    stepNumber: 7,
    label: "Completed",
    shortLabel: "Done",
    description: "Work completed, tested in front of customer, and customer signature obtained.",
    icon: FiCheckCircle,
    colorScheme: {
      bgLight: "bg-teal-50",
      textLight: "text-teal-700",
      borderLight: "border-teal-200",
      bgDark: "dark:bg-teal-950/40",
      textDark: "dark:text-teal-300",
      borderDark: "dark:border-teal-800/60",
      badgeClass: "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30",
      dotColor: "bg-teal-500",
      gradient: "from-teal-500 to-emerald-600",
    },
    defaultTimestamp: "11:20 AM",
    defaultNote: "Service completed. Customer signed and satisfied with temperature drop to 18°C.",
    allowedActions: ["Generate Final Invoice", "Collect Review", "Share Warranty Card"],
  },
  {
    key: "INVOICE_GENERATED",
    stepNumber: 8,
    label: "Invoice Generated",
    shortLabel: "Invoiced",
    description: "Itemized digital invoice generated with base price, parts, taxes, and discounts.",
    icon: FiFileText,
    colorScheme: {
      bgLight: "bg-fuchsia-50",
      textLight: "text-fuchsia-700",
      borderLight: "border-fuchsia-200",
      bgDark: "dark:bg-fuchsia-950/40",
      textDark: "dark:text-fuchsia-300",
      borderDark: "dark:border-fuchsia-800/60",
      badgeClass: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-500/30",
      dotColor: "bg-fuchsia-500",
      gradient: "from-fuchsia-500 to-pink-600",
    },
    defaultTimestamp: "11:24 AM",
    defaultNote: "Invoice #INV-2026-8941 sent to customer (Total: ₹1,850)",
    allowedActions: ["Send Payment Link", "Collect Cash / QR", "Download PDF Invoice"],
  },
  {
    key: "PAYMENT_COMPLETED",
    stepNumber: 9,
    label: "Payment Completed",
    shortLabel: "Paid",
    description: "Payment received in full. Earnings credited to provider wallet and available for instant payout.",
    icon: FiCreditCard,
    colorScheme: {
      bgLight: "bg-emerald-50",
      textLight: "text-emerald-700",
      borderLight: "border-emerald-200",
      bgDark: "dark:bg-emerald-950/40",
      textDark: "dark:text-emerald-300",
      borderDark: "dark:border-emerald-800/60",
      badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
      dotColor: "bg-emerald-500",
      gradient: "from-emerald-500 to-green-600",
    },
    defaultTimestamp: "11:28 AM",
    defaultNote: "₹1,850 received via UPI (UTR #491028491823). Wallet credited.",
    allowedActions: ["Instant Payout to Bank", "View Earnings Summary", "Ready for Next Job"],
  },
];

export function getStatusStepIndex(key: ProviderJobStatusKey): number {
  return PROVIDER_STATUS_FLOW.findIndex((step) => step.key === key);
}

export function getStatusInfo(key: ProviderJobStatusKey): StatusStepInfo {
  return (
    PROVIDER_STATUS_FLOW.find((step) => step.key === key) ||
    PROVIDER_STATUS_FLOW[0]
  );
}
