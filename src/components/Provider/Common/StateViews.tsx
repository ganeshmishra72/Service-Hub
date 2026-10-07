// components/Provider/Common/StateViews.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiBell,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiEye,
  FiInbox,
  FiLoader,
  FiRefreshCw,
  FiShield,
  FiStar,
  FiUploadCloud,
  FiZap,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// ==========================================
// 1. SKELETON LOADERS
// ==========================================

export function SkeletonBox({
  className = "h-4 w-full",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200/80 dark:bg-neutral-800 ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <Card className="border border-slate-200/70 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/60">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-12 w-12 rounded-2xl" />
          <div className="space-y-2">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-3 w-24" />
          </div>
        </div>
        <SkeletonBox className="h-6 w-20 rounded-full" />
      </div>
      <div className="my-4 space-y-2.5">
        <SkeletonBox className="h-3.5 w-full" />
        <SkeletonBox className="h-3.5 w-4/5" />
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/5">
        <SkeletonBox className="h-4 w-28" />
        <SkeletonBox className="h-9 w-24 rounded-xl" />
      </div>
    </Card>
  );
}

export function SkeletonStats() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card
          key={i}
          className="border border-slate-200/70 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/60"
        >
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-3.5 w-24" />
            <SkeletonBox className="h-10 w-10 rounded-xl" />
          </div>
          <div className="mt-4 space-y-2">
            <SkeletonBox className="h-7 w-28" />
            <SkeletonBox className="h-3 w-36" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

// ==========================================
// 2. GENERIC LOADING SPINNER
// ==========================================

export function LoadingState({
  title = "Loading data...",
  description = "Fetching the latest updates from your marketplace server.",
  fullscreen = false,
}: {
  title?: string;
  description?: string;
  fullscreen?: boolean;
}) {
  const content = (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="relative mb-4 flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400/20" />
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <FiLoader className="h-7 w-7 animate-spin" />
        </div>
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-neutral-200">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-neutral-400">
        {description}
      </p>
    </motion.div>
  );

  if (fullscreen) {
    return (
      <div className="flex min-h-[300px] w-full items-center justify-center">
        {content}
      </div>
    );
  }
  return content;
}

// ==========================================
// 3. GENERIC EMPTY & SPECIFIC PRESET STATES
// ==========================================

export interface EmptyStateProps {
  icon?: IconType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  badge?: string;
  badgeVariant?: "default" | "success" | "warning" | "danger" | "info";
  customGraphic?: React.ReactNode;
}

export function EmptyState({
  icon: Icon = FiInbox,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  badge,
  customGraphic,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/60 p-8 text-center backdrop-blur-sm sm:p-12 dark:border-white/10 dark:bg-neutral-900/40"
    >
      {badge && (
        <Badge
          variant="outline"
          className="mb-4 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
        >
          {badge}
        </Badge>
      )}

      {customGraphic ? (
        <div className="mb-4">{customGraphic}</div>
      ) : (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 shadow-inner dark:bg-white/5 dark:text-neutral-400">
          <Icon className="h-8 w-8" />
        </div>
      )}

      <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-neutral-100">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-neutral-400">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && (
            <Button
              onClick={onAction}
              className="h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-indigo-500 hover:to-violet-500"
            >
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && (
            <Button
              onClick={onSecondary}
              variant="outline"
              className="h-10 rounded-xl border-slate-200 px-4 text-sm font-medium hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}

// Preset specialized empty states
export function EmptyNoRequestsState({ onRefresh }: { onRefresh?: () => void }) {
  return (
    <EmptyState
      title="No New Job Requests"
      description="You're currently active in Pune West. As soon as a customer books a plumbing or electrical service in your 10 km radius, it will show up here instantly."
      actionLabel="Refresh Radar"
      onAction={onRefresh}
      customGraphic={
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-indigo-500/20" />
          <div className="absolute inset-2 animate-pulse rounded-full bg-violet-500/25" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
            <FiZap className="h-7 w-7" />
          </div>
        </div>
      }
    />
  );
}

export function EmptyNoJobsTodayState({ onGoOnline }: { onGoOnline?: () => void }) {
  return (
    <EmptyState
      icon={FiCalendar}
      badge="Schedule Clear"
      title="No Jobs Scheduled Today"
      description="You have no appointments booked for today. Turn on 'Instant Booking' to receive high-priority urgent service requests nearby."
      actionLabel="Go Online / Available"
      onAction={onGoOnline}
    />
  );
}

export function EmptyNoEarningsState({ onViewPricing }: { onViewPricing?: () => void }) {
  return (
    <EmptyState
      icon={FiDollarSign}
      badge="Wallet Ready"
      title="No Earnings Recorded Yet"
      description="Complete your first accepted service job to generate your first invoice and unlock daily instant UPI payouts."
      actionLabel="View Active Job Requests"
      onAction={onViewPricing}
    />
  );
}

export function EmptyNoReviewsState({ onShareProfile }: { onShareProfile?: () => void }) {
  return (
    <EmptyState
      icon={FiStar}
      badge="Feedback Zone"
      title="No Reviews Received Yet"
      description="Customer ratings and verified service reviews will appear here once you finish service jobs and customers submit their feedback."
      actionLabel="How Ratings Work"
      onAction={onShareProfile}
    />
  );
}

export function StateKycPending({ onCheckStatus }: { onCheckStatus?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center dark:border-amber-500/20 dark:bg-amber-950/20"
    >
      <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-lg shadow-amber-500/30">
        <FiClock className="h-8 w-8 animate-pulse" />
      </div>
      <Badge className="mb-2 bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/20 dark:text-amber-300">
        Verification in Progress
      </Badge>
      <h3 className="text-lg font-semibold text-amber-950 dark:text-amber-200">
        KYC Documents Under Review
      </h3>
      <p className="mt-2 max-w-md text-sm text-amber-800/80 dark:text-amber-300/80">
        Your Aadhaar card, trade license, and bank account details are being verified by our compliance team. Expected approval within 2 to 4 business hours.
      </p>
      <div className="mt-5 flex gap-3">
        <Button
          onClick={onCheckStatus}
          className="h-10 rounded-xl bg-amber-600 font-medium text-white hover:bg-amber-700 dark:bg-amber-500 dark:text-neutral-950"
        >
          <FiRefreshCw className="mr-2 h-4 w-4" />
          Check Live Status
        </Button>
      </div>
    </motion.div>
  );
}

export function StateKycRejected({ onReupload }: { onReupload?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center dark:border-rose-500/20 dark:bg-rose-950/20"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-500/30">
        <FiAlertTriangle className="h-8 w-8" />
      </div>
      <Badge className="mb-2 bg-rose-100 text-rose-800 hover:bg-rose-100 dark:bg-rose-500/20 dark:text-rose-300">
        Action Required
      </Badge>
      <h3 className="text-lg font-semibold text-rose-950 dark:text-rose-200">
        KYC Verification Incomplete
      </h3>
      <p className="mt-2 max-w-md text-sm text-rose-800/80 dark:text-rose-300/80">
        Reason: Aadhaar card photo was blurry and address was illegible. Please submit a high-resolution color photo or PDF.
      </p>
      <div className="mt-5 flex gap-3">
        <Button
          onClick={onReupload}
          className="h-10 rounded-xl bg-rose-600 font-semibold text-white hover:bg-rose-700 shadow-md shadow-rose-500/20"
        >
          <FiUploadCloud className="mr-2 h-4 w-4" />
          Re-Upload Documents
        </Button>
      </div>
    </motion.div>
  );
}

export function StatePaymentPending({ onTrackPayout }: { onTrackPayout?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-sky-200 bg-sky-50/70 p-8 text-center dark:border-sky-500/20 dark:bg-sky-950/20"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-lg shadow-sky-500/30">
        <FiClock className="h-8 w-8 animate-spin" />
      </div>
      <Badge className="mb-2 bg-sky-100 text-sky-800 hover:bg-sky-100 dark:bg-sky-500/20 dark:text-sky-300">
        Payout Processing
      </Badge>
      <h3 className="text-lg font-semibold text-sky-950 dark:text-sky-200">
        Bank Transfer of ₹4,250 in Progress
      </h3>
      <p className="mt-2 max-w-md text-sm text-sky-800/80 dark:text-sky-300/80">
        Initiated via IMPS to HDFC Bank A/C ending in 4912. Reference #IMPS-892410294. Usually credited within 15 minutes.
      </p>
      <div className="mt-5">
        <Button
          onClick={onTrackPayout}
          variant="outline"
          className="h-10 rounded-xl border-sky-300 bg-white text-sky-800 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-transparent dark:text-sky-300"
        >
          Track Payout Reference
        </Button>
      </div>
    </motion.div>
  );
}

export function EmptyNoNotificationsState() {
  return (
    <EmptyState
      icon={FiBell}
      title="All Caught Up!"
      description="You don't have any unread notifications or customer alerts at this time."
    />
  );
}

// ==========================================
// 4. ERROR STATE
// ==========================================

export function ErrorState({
  title = "Failed to load data",
  description = "Something went wrong while connecting to ServiceHub cloud services. Please check your connection and retry.",
  errorCode = "ERR_NETWORK_TIMEOUT",
  onRetry,
}: {
  title?: string;
  description?: string;
  errorCode?: string;
  onRetry?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200/80 bg-rose-50/50 p-8 text-center dark:border-rose-500/20 dark:bg-rose-950/20"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-500/30">
        <FiAlertCircle className="h-8 w-8" />
      </div>
      <Badge
        variant="outline"
        className="mb-2 font-mono text-[11px] text-rose-600 dark:text-rose-400"
      >
        {errorCode}
      </Badge>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-neutral-100">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-neutral-400">
        {description}
      </p>
      {onRetry && (
        <Button
          onClick={onRetry}
          className="mt-6 h-10 rounded-xl bg-slate-900 font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <FiRefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      )}
    </motion.div>
  );
}

// ==========================================
// 5. SUCCESS STATE
// ==========================================

export function SuccessState({
  title = "Action Successful!",
  description = "Your operation was completed smoothly and recorded in your provider dashboard.",
  actionLabel = "Continue",
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-8 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20"
    >
      <motion.div
        initial={{ scale: 0.5, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 20 }}
        className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30"
      >
        <FiCheckCircle className="h-8 w-8" />
      </motion.div>
      <h3 className="text-lg font-semibold text-emerald-950 dark:text-emerald-200">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-emerald-800/80 dark:text-emerald-300/80">
        {description}
      </p>
      {onAction && (
        <Button
          onClick={onAction}
          className="mt-6 h-10 rounded-xl bg-emerald-600 font-semibold text-white hover:bg-emerald-700 shadow-md shadow-emerald-500/20"
        >
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}

// ==========================================
// 6. INTERACTIVE STATE SWITCHER / DEMO BAR
// ==========================================

export type DemoStateMode =
  | "content"
  | "loading"
  | "skeleton"
  | "empty_requests"
  | "empty_jobs"
  | "empty_earnings"
  | "empty_reviews"
  | "kyc_pending"
  | "kyc_rejected"
  | "payment_pending"
  | "empty_notifications"
  | "error"
  | "success";

export function StateDemoSwitcher({
  currentMode,
  onChange,
}: {
  currentMode: DemoStateMode;
  onChange: (mode: DemoStateMode) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const options: { id: DemoStateMode; label: string; badge?: string }[] = [
    { id: "content", label: "Normal Content" },
    { id: "loading", label: "Loading Spinner" },
    { id: "skeleton", label: "Skeleton Loading" },
    { id: "empty_requests", label: "No New Requests" },
    { id: "empty_jobs", label: "No Jobs Today" },
    { id: "empty_earnings", label: "No Earnings Yet" },
    { id: "empty_reviews", label: "No Reviews Yet" },
    { id: "kyc_pending", label: "KYC Pending" },
    { id: "kyc_rejected", label: "KYC Rejected" },
    { id: "payment_pending", label: "Payment Pending" },
    { id: "empty_notifications", label: "No Notifications" },
    { id: "error", label: "Error / Retry State" },
    { id: "success", label: "Success State" },
  ];

  return (
    <div className="mb-6 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 to-violet-50/90 p-4 backdrop-blur-sm dark:border-indigo-500/20 dark:from-indigo-950/30 dark:to-violet-950/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
            <FiEye className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
              State Preview Bar
            </p>
            <p className="text-xs text-slate-600 dark:text-neutral-400">
              Current state: <strong className="text-indigo-600 dark:text-indigo-400">{currentMode}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {options.slice(0, 5).map((opt) => (
            <button
              key={opt.id}
              onClick={() => onChange(opt.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                currentMode === opt.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white/80 text-slate-700 hover:bg-white dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsOpen(!isOpen)}
            className="h-7 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300"
          >
            {isOpen ? "Less States ▲" : "More States ▼"}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 overflow-hidden border-t border-indigo-200/50 pt-3 dark:border-indigo-500/20"
          >
            <div className="flex flex-wrap gap-1.5">
              {options.slice(5).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onChange(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    currentMode === opt.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white/80 text-slate-700 hover:bg-white dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
