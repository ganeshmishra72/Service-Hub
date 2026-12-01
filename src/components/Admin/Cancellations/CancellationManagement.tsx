// components/Admin/Cancellations/CancellationManagement.tsx
"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useQueries } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FiX,
  FiUser,
  FiTool,
  FiAlertCircle,
  FiRefreshCw,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiDollarSign,
  FiTrendingDown,
  FiActivity,
  FiBarChart2,
  FiFileText,
  FiCheckCircle,
  FiSlash,
  FiClock,
  FiShield,
} from "react-icons/fi";
import { useAdminBookings } from "@/hooks/AdminHooks";
import { getBookingHistory } from "@/service/BookingService";
import type { BookingResponse } from "@/types/booking";

export type CancelledBy = "CUSTOMER" | "PROVIDER" | "ADMIN" | "SYSTEM";
export type RefundStatus = "PENDING" | "PROCESSED" | "FAILED" | "NOT_APPLICABLE";

export interface Cancellation {
  id: string;
  bookingId: string;
  customerName: string;
  customerPhone: string;
  providerName: string | null;
  providerPhone?: string;
  serviceName: string;
  category: string;
  city: string;
  cancelledBy: CancelledBy;
  reason: string;
  cancellationTime: string;
  amount: number;
  refundAmount: number;
  refundStatus: RefundStatus;
  refundProcessedAt: string | null;
  penaltyCharged: boolean;
  penaltyAmount: number;
  policyApplied: string;
}

const CANCELLED_BY_CONFIG: Record<CancelledBy, { label: string; color: string; bg: string }> = {
  CUSTOMER: { label: "Customer", color: "text-indigo-700 dark:text-indigo-300", bg: "bg-indigo-100 dark:bg-indigo-500/20" },
  PROVIDER: { label: "Provider", color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-100 dark:bg-amber-500/20" },
  ADMIN: { label: "Admin", color: "text-rose-700 dark:text-rose-300", bg: "bg-rose-100 dark:bg-rose-500/20" },
  SYSTEM: { label: "System", color: "text-slate-700 dark:text-neutral-300", bg: "bg-slate-100 dark:bg-white/10" },
};

const REFUND_CONFIG: Record<RefundStatus, { label: string; color: string }> = {
  PENDING: { label: "Pending", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
  PROCESSED: { label: "Processed", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" },
  FAILED: { label: "Failed", color: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300" },
  NOT_APPLICABLE: { label: "N/A", color: "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-neutral-400" },
};

const PAGE_SIZE = 8;

const TERMINAL_STATUSES = new Set(["CANCELLED", "REJECTED", "FAILED"]);

const BAR_COLORS = ["bg-indigo-500", "bg-amber-500", "bg-violet-500", "bg-slate-500", "bg-rose-500"];

/** cancelledBy follows backend ownership rules: only customers cancel, only providers reject. */
function cancelledByFor(status: string): CancelledBy {
  if (status === "REJECTED") return "PROVIDER";
  if (status === "FAILED") return "SYSTEM";
  return "CUSTOMER";
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
}

function toCancellation(b: BookingResponse, reason: string): Cancellation {
  const amount = b.finalPrice ?? b.estimatedPrice ?? 0;
  return {
    id: `CXL-${b.id.slice(0, 8).toUpperCase()}`,
    bookingId: b.id.slice(0, 8).toUpperCase(),
    customerName: `Customer ${b.customerId.slice(0, 8)}`,
    customerPhone: "—",
    providerName: b.providerId ? `Provider ${b.providerId.slice(0, 8)}` : null,
    serviceName: `Service ${b.serviceId.slice(0, 8)}`,
    category: "—",
    city: "—",
    cancelledBy: cancelledByFor(b.status),
    reason,
    cancellationTime: formatDateTime(b.updatedAt),
    amount,
    refundAmount: 0,
    // No payment service exists: refunds are unsupported, never pending.
    refundStatus: "NOT_APPLICABLE",
    refundProcessedAt: null,
    penaltyCharged: false,
    penaltyAmount: 0,
    policyApplied: "—",
  };
}

export default function CancellationManagement() {
  const adminBookingsQuery = useAdminBookings();
  const allBookings = useMemo(() => adminBookingsQuery.data ?? [], [adminBookingsQuery.data]);
  const cancelledBookings = useMemo(
    () => allBookings.filter((b) => TERMINAL_STATUSES.has(b.status)),
    [allBookings]
  );

  // Real cancellation reasons come from each booking's status-history notes.
  const historyQueries = useQueries({
    queries: cancelledBookings.map((b) => ({
      queryKey: ["bookings", b.id, "history"],
      queryFn: () => getBookingHistory(b.id),
      retry: 1 as const,
      staleTime: 60_000,
    })),
  });

  const reasonsByBookingId = useMemo(() => {
    const map = new Map<string, string>();
    cancelledBookings.forEach((b, i) => {
      const history = historyQueries[i]?.data ?? [];
      const terminal = [...history].reverse().find((h) => TERMINAL_STATUSES.has(h.newStatus));
      const note = (terminal ?? [...history].reverse()[0])?.note?.trim();
      map.set(b.id, note || "Reason not recorded");
    });
    return map;
  }, [cancelledBookings, historyQueries]);

  const cancellations = useMemo<Cancellation[]>(
    () => cancelledBookings.map((b) => toCancellation(b, reasonsByBookingId.get(b.id) ?? "Reason not recorded")),
    [cancelledBookings, reasonsByBookingId]
  );

  const [cancelledByFilter, setCancelledByFilter] = useState<string>("ALL");
  const [refundFilter, setRefundFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedCancellation, setSelectedCancellation] = useState<Cancellation | null>(null);

  const filtered = useMemo(() => {
    return cancellations.filter((c) => {
      const matchSearch =
        !search ||
        c.bookingId.toLowerCase().includes(search.toLowerCase()) ||
        c.customerName.toLowerCase().includes(search.toLowerCase()) ||
        c.serviceName.toLowerCase().includes(search.toLowerCase()) ||
        c.city.toLowerCase().includes(search.toLowerCase());
      const matchBy = cancelledByFilter === "ALL" || c.cancelledBy === cancelledByFilter;
      const matchRefund = refundFilter === "ALL" || c.refundStatus === refundFilter;
      return matchSearch && matchBy && matchRefund;
    });
  }, [cancellations, search, cancelledByFilter, refundFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;

  // Analytics Metrics
  const total = allBookings.length;
  const customerCancellations = cancellations.filter((c) => c.cancelledBy === "CUSTOMER").length;
  const providerCancellations = cancellations.filter((c) => c.cancelledBy === "PROVIDER").length;
  const adminCancellations = cancellations.filter((c) => c.cancelledBy === "ADMIN").length;
  const systemCancellations = cancellations.filter((c) => c.cancelledBy === "SYSTEM").length;

  const pct = (n: number) => (cancellations.length > 0 ? Math.round((n / cancellations.length) * 100) : 0);
  const customerPct = pct(customerCancellations);
  const providerPct = pct(providerCancellations);
  const adminPct = pct(adminCancellations);
  const systemPct = 100 - customerPct - providerPct - adminPct;

  const cancellationRate = total > 0 ? ((cancellations.length / total) * 100).toFixed(1) : "0.0";

  // No payment service exists: nothing can be pending or processed.
  const pendingRefunds: Cancellation[] = [];
  const pendingAmount = 0;

  const reasonBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    cancellations.forEach((c) => {
      counts.set(c.reason, (counts.get(c.reason) ?? 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([reason, count], i) => ({
        reason,
        count,
        percent: cancellations.length > 0 ? Math.round((count / cancellations.length) * 100) : 0,
        color: BAR_COLORS[i % BAR_COLORS.length],
      }));
  }, [cancellations]);

  // Refunds are unsupported: no payment service or refund endpoint exists.
  const handleProcessRefund = (_id: string) => {
    toast.error("Refunds are not supported: no payment service is configured.");
  };

  const handleProcessAllPending = () => {
    toast.error("Refunds are not supported: no payment service is configured.");
  };

  const conicGradient = `conic-gradient(
    #6366f1 0% ${customerPct}%,
    #f59e0b ${customerPct}% ${customerPct + providerPct}%,
    #f43f5e ${customerPct + providerPct}% ${customerPct + providerPct + adminPct}%,
    #94a3b8 ${customerPct + providerPct + adminPct}% 100%
  )`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
              Drop-off & Churn Intelligence
            </Badge>
            <span className="text-xs text-slate-500">Order Cancellation Ledger & Settlement</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cancellation Management & Analytics
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-slate-500 dark:text-neutral-400">
            Live cancelled, rejected, and failed bookings. Cancellation reasons come from each
            booking&apos;s status history. Refunds are unsupported: no payment service is configured.
          </p>
        </div>

        {pendingRefunds.length > 0 && (
          <Button
            onClick={handleProcessAllPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
          >
            <FiCheckCircle className="mr-1.5 h-4 w-4" /> Clear All Pending Refunds ({pendingRefunds.length})
          </Button>
        )}
      </div>

      {adminBookingsQuery.isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 dark:border-white/10 dark:bg-neutral-900" aria-label="Loading cancellations">
          Loading cancellation records...
        </div>
      )}
      {adminBookingsQuery.isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
          <p className="font-bold">Could not load cancellations.</p>
          <button onClick={() => adminBookingsQuery.refetch()} className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white">
            Try again
          </button>
        </div>
      )}

      {/* KPI Analytics Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Cancellation Rate",
            value: `${cancellationRate}%`,
            sub: `${cancellations.length} of ${total} bookings cancelled`,
            icon: FiTrendingDown,
            color: "from-emerald-500 to-teal-600",
            shadow: "shadow-emerald-500/20",
          },
          {
            label: "Customer Cancellations",
            value: `${customerCancellations} (${customerPct}%)`,
            sub: "Client voluntary cancellation",
            icon: FiUser,
            color: "from-indigo-500 to-violet-600",
            shadow: "shadow-indigo-500/20",
          },
          {
            label: "Provider Cancellations",
            value: `${providerCancellations} (${providerPct}%)`,
            sub: "Technician no-show / breakdown",
            icon: FiTool,
            color: "from-amber-500 to-orange-600",
            shadow: "shadow-amber-500/20",
          },
          {
            label: "Pending Refund Escrow",
            value: `₹${pendingAmount.toLocaleString("en-IN")}`,
            sub: "Refunds unsupported: no payment service",
            icon: FiDollarSign,
            color: "from-rose-500 to-pink-600",
            shadow: "shadow-rose-500/20",
          },
        ].map((kpi) => (
          <Card key={kpi.label} className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{kpi.sub}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.color} shadow-lg ${kpi.shadow}`}>
                <kpi.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Analytics Visualization Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Top Cancellation Reasons (7 cols) */}
        <div className="lg:col-span-7">
          <Card className="border border-slate-200/80 bg-white/95 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/90 h-full">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
              <div className="flex items-center gap-2">
                <FiBarChart2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-neutral-200">
                  Top Cancellation Reasons Analysis
                </h3>
              </div>
              <span className="text-xs text-slate-400">All recorded cancellations</span>
            </div>

            <div className="space-y-3.5">
              {reasonBreakdown.map((item) => (
                <div key={item.reason} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-neutral-200">{item.reason}</span>
                    <span className="font-bold text-slate-600 dark:text-neutral-400">
                      {item.count} orders ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Cancelled By Donut & Refund Escrow (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border border-slate-200/80 bg-white/95 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/90">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-neutral-200">
                Cancellation Attribution Breakdown
              </h3>
              <Badge className="bg-slate-100 text-[10px] dark:bg-white/10">All Sources</Badge>
            </div>

            <div className="flex items-center gap-5 pt-1">
              {/* CSS Conic Gradient Donut */}
              <div
                className="h-24 w-24 flex-none rounded-full shadow-inner flex items-center justify-center"
                style={{ background: conicGradient }}
              >
                <div className="h-14 w-14 rounded-full bg-white dark:bg-neutral-900 flex items-center justify-center">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-neutral-300">
                    {total} Total
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="space-y-1.5 flex-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Customer Voluntary
                  </span>
                  <span className="font-bold">{customerPct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Provider No-Show
                  </span>
                  <span className="font-bold">{providerPct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Admin Safety Halt
                  </span>
                  <span className="font-bold">{adminPct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> System Timeout
                  </span>
                  <span className="font-bold">{systemPct}%</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="border border-slate-200/80 bg-white/95 p-4 shadow-xs dark:border-white/10 dark:bg-neutral-900/90">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search booking ID, customer, service..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
            />
          </div>

          <select
            value={cancelledByFilter}
            onChange={(e) => { setCancelledByFilter(e.target.value); setPage(1); }}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
          >
            <option value="ALL">All Attribution</option>
            <option value="CUSTOMER">Customer Cancelled</option>
            <option value="PROVIDER">Provider Cancelled</option>
            <option value="ADMIN">Admin Cancelled</option>
            <option value="SYSTEM">System Timed Out</option>
          </select>

          <select
            value={refundFilter}
            onChange={(e) => { setRefundFilter(e.target.value); setPage(1); }}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
          >
            <option value="ALL">All Refund States</option>
            <option value="PENDING">Pending Refund</option>
            <option value="PROCESSED">Processed Refund</option>
            <option value="FAILED">Failed Refund</option>
            <option value="NOT_APPLICABLE">Not Applicable</option>
          </select>

          <span className="text-xs text-slate-400 ml-auto">
            {filtered.length} cancellations logged
          </span>
        </div>
      </Card>

      {/* CANCELLATIONS AUDIT TABLE */}
      <Card className="border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                <th className="px-4 py-3.5">Booking ID</th>
                <th className="px-4 py-3.5">Cancelled By</th>
                <th className="px-4 py-3.5">Reason</th>
                <th className="px-4 py-3.5">Time Logged</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-4 py-3.5">Refund Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {paginated.map((c) => {
                const byConfig = CANCELLED_BY_CONFIG[c.cancelledBy];
                const refConfig = REFUND_CONFIG[c.refundStatus];

                return (
                  <tr key={c.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                    {/* Booking ID */}
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCancellation(c)}
                        className="font-mono font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        #{c.bookingId}
                      </button>
                      <div className="text-[11px] text-slate-500">
                        {c.customerName} · {c.city}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{c.serviceName}</div>
                    </td>

                    {/* Cancelled By */}
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${byConfig.bg} ${byConfig.color}`}>
                        {byConfig.label}
                      </span>
                    </td>

                    {/* Reason */}
                    <td className="px-4 py-3.5">
                      <p className="max-w-[240px] truncate font-medium text-slate-800 dark:text-neutral-200" title={c.reason}>
                        {c.reason}
                      </p>
                      <span className="text-[10px] text-slate-400 block">{c.policyApplied}</span>
                    </td>

                    {/* Time */}
                    <td className="px-4 py-3.5 text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                      {c.cancellationTime}
                    </td>

                    {/* Amount */}
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                      ₹{c.amount.toLocaleString("en-IN")}
                      {c.penaltyCharged && (
                        <div className="text-[10px] font-semibold text-rose-500">
                          Penalty: ₹{c.penaltyAmount}
                        </div>
                      )}
                    </td>

                    {/* Refund Status */}
                    <td className="px-4 py-3.5">
                      <Badge className={refConfig.color + " text-[10px] font-semibold"}>
                        {refConfig.label}
                      </Badge>
                      {c.refundProcessedAt && (
                        <div className="text-[9px] text-slate-400 mt-0.5">{c.refundProcessedAt}</div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setSelectedCancellation(c)}
                          title="Inspect Cancellation Audit"
                          className="h-7 w-7 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          <FiEye className="h-3.5 w-3.5" />
                        </Button>

                        {c.refundStatus === "PENDING" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleProcessRefund(c.id)}
                            className="h-7 text-[11px] font-semibold text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                          >
                            <FiDollarSign className="mr-0.5 h-3 w-3" /> Refund
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-3 dark:border-white/10">
          <span className="text-xs text-slate-500">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} cancellations
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 disabled:opacity-30 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/10"
            >
              <FiChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold transition ${
                  page === p
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/10"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 disabled:opacity-30 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/10"
            >
              <FiChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* CANCELLATION AUDIT MODAL DRAWER */}
      <AnimatePresence>
        {selectedCancellation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-2xs"
              onClick={() => setSelectedCancellation(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              className="relative w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                      #{selectedCancellation.bookingId}
                    </span>
                    <Badge className={REFUND_CONFIG[selectedCancellation.refundStatus].color + " text-[10px]"}>
                      {REFUND_CONFIG[selectedCancellation.refundStatus].label}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500">Audit Record: {selectedCancellation.id}</p>
                </div>

                <button
                  onClick={() => setSelectedCancellation(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Reason & Attribution */}
                <div className="rounded-xl bg-rose-50/70 p-3.5 dark:bg-rose-950/20 space-y-1.5 border border-rose-200/60 dark:border-rose-500/20">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-800 dark:text-rose-300">
                      Cancellation Reason
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-neutral-900 text-rose-600">
                      Initiated by {selectedCancellation.cancelledBy}
                    </span>
                  </div>
                  <p className="text-slate-800 dark:text-rose-100">{selectedCancellation.reason}</p>
                  <p className="text-[11px] text-slate-500">{selectedCancellation.policyApplied}</p>
                </div>

                {/* Parties */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200/80 p-3 dark:border-white/10">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Customer</span>
                    <p className="font-bold text-slate-900 dark:text-white">{selectedCancellation.customerName}</p>
                    <p className="text-slate-500 text-[11px]">{selectedCancellation.customerPhone}</p>
                    <p className="text-slate-400 text-[11px]">{selectedCancellation.city}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 p-3 dark:border-white/10">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Assigned Partner</span>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {selectedCancellation.providerName || "Unassigned"}
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      {selectedCancellation.providerPhone || "N/A"}
                    </p>
                  </div>
                </div>

                {/* Financial Ledger */}
                <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-1.5 dark:border-white/10">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Financial Reconciliation</span>
                  <div className="flex justify-between">
                    <span>Order Value</span>
                    <strong className="font-mono">₹{selectedCancellation.amount.toLocaleString("en-IN")}</strong>
                  </div>
                  {selectedCancellation.penaltyCharged && (
                    <div className="flex justify-between text-rose-600">
                      <span>Deductions / Fee</span>
                      <strong className="font-mono">-₹{selectedCancellation.penaltyAmount}</strong>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-900 dark:text-white dark:border-white/5">
                    <span>Net Refund Disbursed</span>
                    <strong className="font-mono text-emerald-600">
                      ₹{selectedCancellation.refundAmount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedCancellation(null)}>
                  Close
                </Button>
                {selectedCancellation.refundStatus === "PENDING" && (
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    onClick={() => handleProcessRefund(selectedCancellation.id)}
                  >
                    Authorize ₹{selectedCancellation.refundAmount.toLocaleString("en-IN")} Refund
                  </Button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
