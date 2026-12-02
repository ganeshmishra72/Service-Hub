// components/Admin/Providers/ProviderDetailDrawer.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheckCircle,
  FiClock,
  FiPhone,
  FiStar,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ProviderProfileResponse } from "@/types/provider";
import { useAdminBookings } from "@/hooks/AdminHooks";
import { useAdminProviderKycSummary } from "@/hooks/KycHooks";
import { useProviderRating, useProviderReviews } from "@/hooks/ReviewHooks";

interface ProviderDetailDrawerProps {
  provider: ProviderProfileResponse | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProviderDetailDrawer({
  provider,
  isOpen,
  onClose,
}: ProviderDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "jobs" | "earnings" | "reviews"
  >("overview");

  const bookingsQuery = useAdminBookings();
  const kycSummaryQuery = useAdminProviderKycSummary(isOpen ? (provider?.id ?? null) : null);
  const ratingQuery = useProviderRating(provider?.id ?? null);
  const reviewsQuery = useProviderReviews(provider?.id ?? null);

  const jobs = useMemo(
    () =>
      (bookingsQuery.data ?? []).filter(
        (b) => provider && b.providerId === provider.userId
      ),
    [bookingsQuery.data, provider]
  );
  const completed = jobs.filter((b) => b.status === "COMPLETED");
  const completionRate =
    jobs.length > 0 ? Math.round((completed.length / jobs.length) * 100) : 0;
  const estimatedEarnings = completed.reduce(
    (sum, b) => sum + (b.finalPrice ?? b.estimatedPrice ?? 0),
    0
  );
  const reviews = useMemo(
    () => reviewsQuery.data?.content ?? [],
    [reviewsQuery.data]
  );

  if (!provider) return null;

  const initials = `${provider.firstName?.charAt(0) ?? "P"}${provider.lastName?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Provider details: ${provider.firstName} ${provider.lastName}`}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="flex w-screen max-w-xl flex-col bg-white shadow-2xl dark:bg-neutral-900"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-md">
                    {initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        {provider.id.slice(0, 8)}
                      </span>
                      <Badge
                        className={
                          provider.verificationStatus === "VERIFIED"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                        }
                      >
                        {provider.verificationStatus}
                      </Badge>
                      <Badge
                        className={
                          provider.availability
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-300 text-slate-800 dark:bg-neutral-700 dark:text-neutral-200"
                        }
                      >
                        {provider.availability ? "AVAILABLE" : "OFFLINE"}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {provider.firstName} {provider.lastName}
                    </h3>
                  </div>
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="h-9 w-9 rounded-xl"
                >
                  <FiX className="h-5 w-5" />
                </Button>
              </div>

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs sm:text-sm">
                {/* Scorecard (real records) */}
                <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-[10px] text-slate-400">Rating</span>
                    <p className="font-bold text-slate-900 dark:text-white">
                      ⭐ {ratingQuery.data ? ratingQuery.data.averageRating.toFixed(1) : "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Jobs Done</span>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {bookingsQuery.isLoading ? "…" : completed.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Completion</span>
                    <p className="font-bold text-slate-900 dark:text-white">{completionRate}%</p>
                  </div>
                </div>

                {/* Profile Information (read-only) */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-semibold text-slate-700 dark:text-neutral-300">{provider.phone || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Bio:</span>
                    <span className="font-semibold text-slate-700 dark:text-neutral-300 text-right max-w-[60%]">{provider.bio || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Joined:</span>
                    <span>{new Date(provider.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="no-scrollbar flex overflow-x-auto border-b border-slate-200 dark:border-white/10">
                  {[
                    { id: "overview", label: "Overview" },
                    { id: "jobs", label: `Job History (${jobs.length})` },
                    { id: "earnings", label: "Earnings" },
                    { id: "reviews", label: `Reviews (${ratingQuery.data?.totalReviews ?? 0})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`px-3 py-2 text-xs font-semibold whitespace-nowrap transition border-b-2 ${
                        activeTab === tab.id
                          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                          : "border-transparent text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab: Overview */}
                {activeTab === "overview" && (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>Job Completion Rate (live bookings):</span>
                        <span className="text-emerald-600 font-bold">{completionRate}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-700">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${completionRate}%` }} />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      On-time arrival and acceptance rates are not tracked by the backend and are
                      intentionally not shown.
                    </p>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-neutral-800/40">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          KYC Documents ({kycSummaryQuery.data?.uploadedCount ?? 0})
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {kycSummaryQuery.data
                            ? `${kycSummaryQuery.data.verifiedCount} verified · ${kycSummaryQuery.data.pendingCount} pending · ${kycSummaryQuery.data.rejectedCount} rejected`
                            : "Inspect documents in KYC Verification Desk"}
                        </p>
                      </div>
                      <Link
                        href="/admin/verification"
                        onClick={onClose}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                      >
                        Review KYC
                      </Link>
                    </div>
                  </div>
                )}

                {/* Tab: Jobs (real) */}
                {activeTab === "jobs" && (
                  <div className="space-y-2.5">
                    {bookingsQuery.isLoading && (
                      <p className="py-6 text-center text-xs text-slate-400">Loading jobs...</p>
                    )}
                    {!bookingsQuery.isLoading && jobs.length === 0 && (
                      <p className="py-6 text-center text-xs text-slate-400">No assigned bookings for this provider yet.</p>
                    )}
                    {jobs.map((j) => (
                      <div
                        key={j.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex justify-between items-start font-semibold">
                          <div>
                            <span className="font-mono text-[10px] text-slate-400">#{j.id.slice(0, 8).toUpperCase()}</span>
                            <p className="text-slate-900 dark:text-white font-bold">Service {j.serviceId.slice(0, 8)}</p>
                          </div>
                          <Badge className="bg-indigo-50 text-indigo-700 text-[10px]">
                            {j.status.replaceAll("_", " ")}
                          </Badge>
                        </div>
                        <div className="mt-2 flex justify-between text-slate-500 text-[11px]">
                          <span>{new Date(j.scheduledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            ₹{(j.finalPrice ?? j.estimatedPrice ?? 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab: Earnings (estimates, honestly labeled) */}
                {activeTab === "earnings" && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                    <p className="font-bold">Estimated earnings: ₹{estimatedEarnings.toLocaleString("en-IN")}</p>
                    <p className="mt-1">
                      Sum of recorded prices on {completed.length} completed booking(s). This is an
                      estimate from booking records, not verified payouts: no payment or payout
                      service exists.
                    </p>
                  </div>
                )}

                {/* Tab: Reviews (real published reviews) */}
                {activeTab === "reviews" && (
                  <div className="space-y-2 text-xs">
                    {reviewsQuery.isLoading && (
                      <p className="py-6 text-center text-slate-400">Loading reviews...</p>
                    )}
                    {!reviewsQuery.isLoading && reviews.length === 0 && (
                      <p className="py-6 text-center text-slate-400">No published reviews for this provider yet.</p>
                    )}
                    {reviews.map((r) => (
                      <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                        <div className="flex justify-between font-semibold">
                          <span>Customer {r.customerId.slice(0, 8)}</span>
                          <span className="text-amber-500 font-bold">⭐ {r.rating}/5</span>
                        </div>
                        {r.comment && (
                          <p className="mt-1 text-slate-600 dark:text-neutral-300">“{r.comment}”</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Admin Actions Bar */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-2">
                    Partner Management Actions
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Verification decisions live on the verification desk. Suspend and direct-message
                    actions are not supported by the backend.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href="/admin/verification">
                      <Button size="sm" className="h-8 rounded-xl bg-emerald-600 text-xs font-semibold text-white">
                        <FiCheckCircle className="mr-1 h-3.5 w-3.5" />
                        Open Verification Desk
                      </Button>
                    </Link>
                    <Button size="sm" variant="outline" disabled className="h-8 rounded-xl text-xs opacity-50" title="Not supported by backend">
                      Suspend Account
                    </Button>
                  </div>
                </div>

                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <FiClock className="h-3 w-3" />
                  Bank, UPI, skills, and experience fields are not stored by the backend and are
                  intentionally not shown.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
