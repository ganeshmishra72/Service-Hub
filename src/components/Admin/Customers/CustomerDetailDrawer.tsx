// components/Admin/Customers/CustomerDetailDrawer.tsx
"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheckCircle,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CustomerProfileResponseData } from "@/types/customer";
import { useAdminBookings } from "@/hooks/AdminHooks";
import { useReviewReports } from "@/hooks/AdminHooks";

interface CustomerDetailDrawerProps {
  customer: CustomerProfileResponseData | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CustomerDetailDrawer({
  customer,
  isOpen,
  onClose,
}: CustomerDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"bookings" | "payments" | "complaints" | "reviews">("bookings");
  const bookingsQuery = useAdminBookings();
  const reportsQuery = useReviewReports("PENDING");

  const bookings = useMemo(
    () =>
      (bookingsQuery.data ?? []).filter(
        (b) => customer && b.customerId === customer.userId
      ),
    [bookingsQuery.data, customer]
  );
  const recordedAmount = useMemo(
    () => bookings.reduce((sum, b) => sum + (b.finalPrice ?? b.estimatedPrice ?? 0), 0),
    [bookings]
  );
  const complaints = useMemo(
    () =>
      (reportsQuery.data?.content ?? []).filter(
        (r) => customer && r.reportedBy === customer.userId
      ),
    [reportsQuery.data, customer]
  );

  if (!customer) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Customer details: ${customer.firstName} ${customer.lastName}`}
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
              transition={{ type: "spring", stiffness: 350, damping: 32 }}
              className="flex w-screen max-w-xl flex-col bg-white shadow-2xl dark:bg-neutral-900"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 font-bold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {customer.firstName?.charAt(0) || <FiUser className="h-5 w-5" />}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {customer.firstName} {customer.lastName}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">Profile {customer.id.slice(0, 8)}</p>
                  </div>
                  <Badge className="bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-300">
                    {customer.verificationStatus}
                  </Badge>
                </div>
                <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10">
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs sm:text-sm">
                {/* Stats Summary Bar (real booking records) */}
                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-[10px] text-slate-400">Total Orders</span>
                    <p className="font-bold text-slate-900 dark:text-white text-base">
                      {bookingsQuery.isLoading ? "…" : bookings.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Recorded Amount</span>
                    <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                      ₹{recordedAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Avg Rating Given</span>
                    <p className="font-bold text-slate-900 dark:text-white text-base">—</p>
                  </div>
                </div>
                <p className="-mt-2 text-[10px] text-slate-400">
                  Amounts are booking estimates/final prices, not collected payments (no payment service).
                  Ratings given by this customer are not exposed to admins.
                </p>

                {/* Profile & Contact Details (read-only: no admin edit endpoint) */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-3">
                    Contact Information
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                      <FiPhone className="h-4 w-4 text-slate-400" />
                      <span className="font-semibold">{customer.phone || "—"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                      <FiMail className="h-4 w-4 text-slate-400" />
                      <span>User ID: {customer.userId.slice(0, 8)}…</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700 dark:text-neutral-300">
                      <FiMapPin className="h-4 w-4 flex-none text-slate-400 mt-0.5" />
                      <span>{customer.bio || "No bio provided."}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Joined {new Date(customer.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                </div>

                {/* Navigation Tabs */}
                <div className="flex border-b border-slate-200 dark:border-white/10">
                  {[
                    { id: "bookings", label: `Recent Bookings (${bookings.length})` },
                    { id: "payments", label: "Payment Ledger" },
                    { id: "complaints", label: `Complaints (${complaints.length})` },
                    { id: "reviews", label: "Reviews Left" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`px-3 py-2 text-xs font-semibold transition border-b-2 ${
                        activeTab === tab.id
                          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                          : "border-transparent text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Bookings (real) */}
                {activeTab === "bookings" && (
                  <div className="space-y-2.5">
                    {bookingsQuery.isLoading && (
                      <p className="py-6 text-center text-xs text-slate-400">Loading bookings...</p>
                    )}
                    {!bookingsQuery.isLoading && bookings.length === 0 && (
                      <p className="py-6 text-center text-xs text-slate-400">No bookings for this customer yet.</p>
                    )}
                    {bookings.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex justify-between items-start font-semibold">
                          <div>
                            <span className="font-mono text-[10px] text-slate-400">#{b.id.slice(0, 8).toUpperCase()}</span>
                            <p className="text-slate-900 dark:text-white font-bold">Service {b.serviceId.slice(0, 8)}</p>
                          </div>
                          <Badge className="bg-indigo-50 text-indigo-700 text-[10px]">
                            {b.status.replaceAll("_", " ")}
                          </Badge>
                        </div>
                        <div className="mt-2 flex justify-between text-slate-500 text-[11px]">
                          <span>{new Date(b.scheduledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            ₹{(b.finalPrice ?? b.estimatedPrice ?? 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 2: Payments (no backend) */}
                {activeTab === "payments" && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                    <p className="font-bold">Payment ledger unavailable</p>
                    <p className="mt-1">No payment service is configured, so there are no payment records for this customer.</p>
                  </div>
                )}

                {/* Tab 3: Complaints (real pending reports filed by this user) */}
                {activeTab === "complaints" && (
                  <div className="space-y-2.5">
                    {complaints.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        <FiCheckCircle className="mx-auto h-8 w-8 text-emerald-500 mb-1" />
                        <p>No pending reports filed by this customer.</p>
                      </div>
                    ) : (
                      complaints.map((r) => (
                        <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                          <p className="font-bold text-slate-900 dark:text-white">{r.reason}</p>
                          {r.description && <p className="mt-1 text-slate-500">{r.description}</p>}
                          <p className="mt-1 text-[10px] text-slate-400">Review {r.reviewId.slice(0, 8)} • {r.status}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 4: Reviews (no admin endpoint) */}
                {activeTab === "reviews" && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                    <p className="font-bold">Reviews unavailable</p>
                    <p className="mt-1">The backend exposes no admin lookup of reviews written by a specific customer.</p>
                  </div>
                )}

                {/* Admin Actions Bar */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-2">
                    Administrative Account Actions
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Suspend, edit, and contact actions are not supported: the backend exposes no
                    admin customer-mutation endpoints.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled className="h-8 text-xs opacity-50" title="Not supported by backend">
                      Suspend account
                    </Button>
                    <Button size="sm" variant="outline" disabled className="h-8 text-xs opacity-50" title="Not supported by backend">
                      Edit profile
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
