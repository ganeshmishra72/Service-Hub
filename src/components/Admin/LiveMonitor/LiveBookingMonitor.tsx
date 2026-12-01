// components/Admin/LiveMonitor/LiveBookingMonitor.tsx
"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminBookings } from "@/hooks/AdminHooks";
import {
  FiActivity,
  FiMapPin,
  FiUser,
  FiClock,
  FiPhone,
  FiRefreshCw,
  FiNavigation,
  FiSearch,
  FiCheckCircle,
  FiTool,
  FiAlertCircle,
  FiEye,
  FiMaximize2,
  FiMinus,
  FiPlus,
  FiRadio,
  FiCompass,
  FiCornerUpRight,
  FiShield,
  FiMessageSquare,
} from "react-icons/fi";

export interface LiveBooking {
  id: string;
  bookingId: string;
  customerName: string;
  providerName: string | null;
  serviceName: string;
  status: "SEARCHING" | "ASSIGNED" | "ON_THE_WAY" | "ARRIVED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  scheduledLabel: string;
  createdLabel: string;
  totalAmount: number;
  problem: string;
}

const BOOKING_TO_LIVE_STATUS: Record<string, LiveBooking["status"]> = {
  REQUESTED: "SEARCHING",
  MATCHING: "SEARCHING",
  PROVIDER_ASSIGNED: "ASSIGNED",
  ACCEPTED: "ASSIGNED",
  ON_THE_WAY: "ON_THE_WAY",
  ARRIVED: "ARRIVED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  REJECTED: "CANCELLED",
  FAILED: "CANCELLED",
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} ${d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
}

/** Backend stores IDs only: names show as short-ID references, never invented. */
function toLiveBooking(b: import("@/types/booking").BookingResponse): LiveBooking {
  return {
    id: b.id,
    bookingId: b.id.slice(0, 8).toUpperCase(),
    customerName: `Customer ${b.customerId.slice(0, 8)}`,
    providerName: b.providerId ? `Provider ${b.providerId.slice(0, 8)}` : null,
    serviceName: `Service ${b.serviceId.slice(0, 8)}`,
    status: BOOKING_TO_LIVE_STATUS[b.status] ?? "SEARCHING",
    scheduledLabel: formatDateTime(b.scheduledAt),
    createdLabel: formatDateTime(b.createdAt),
    totalAmount: b.finalPrice ?? b.estimatedPrice ?? 0,
    problem: b.problemDescription ?? "No description provided.",
  };
}const STATUS_CONFIG = {
  SEARCHING: { label: "Searching", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300", pulse: true },
  ASSIGNED: { label: "Assigned", color: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300", pulse: false },
  ON_THE_WAY: { label: "On the Way", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300", pulse: false },
  ARRIVED: { label: "Arrived", color: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300", pulse: false },
  IN_PROGRESS: { label: "In Progress", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300", pulse: false },
  COMPLETED: { label: "Completed", color: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-neutral-400", pulse: false },
  CANCELLED: { label: "Cancelled", color: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300", pulse: false },
};

const STATUS_TABS = ["ALL", "ON_THE_WAY", "SEARCHING", "IN_PROGRESS", "ARRIVED", "COMPLETED"] as const;

export default function LiveBookingMonitor() {
  const bookingsQuery = useAdminBookings();

  const bookings = useMemo<LiveBooking[]>(
    () => (bookingsQuery.data ?? []).map(toLiveBooking),
    [bookingsQuery.data]
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const selectedBooking = bookings.find((b) => b.id === selectedId) ?? bookings[0] ?? null;

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    const matchSearch =
      !search ||
      b.bookingId.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (b.providerName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    total: bookings.length,
    onWay: bookings.filter((b) => b.status === "ON_THE_WAY").length,
    searching: bookings.filter((b) => b.status === "SEARCHING").length,
    inProgress: bookings.filter((b) => b.status === "IN_PROGRESS").length,
    arrived: bookings.filter((b) => b.status === "ARRIVED").length,
  };

  const handleRefresh = () => {
    bookingsQuery.refetch();
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] flex-col gap-3">
      {/* Top Operations Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-2.5 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
            </span>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Live Dispatch & Booking Monitor
              </h1>
              <p className="text-[11px] text-slate-500">Live booking records, auto-refreshed every 30s. No GPS telemetry backend exists.</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 ml-3">
            <Badge className="bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-300 text-xs font-semibold">
              {counts.total} In-Flight
            </Badge>
            <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 text-xs font-semibold">
              <FiNavigation className="mr-1 h-3 w-3" /> {counts.onWay} En Route
            </Badge>
            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 text-xs font-semibold">
              <FiRadio className="mr-1 h-3 w-3 animate-pulse" /> {counts.searching} Unassigned
            </Badge>
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 text-xs font-semibold">
              <FiTool className="mr-1 h-3 w-3" /> {counts.inProgress} Working
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500 dark:border-white/10 dark:bg-neutral-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {bookingsQuery.isFetching ? "Refreshing..." : "Auto-refresh every 30s"}
            </span>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleRefresh}
            className="h-8 rounded-xl text-xs gap-1.5 font-semibold"
          >
            <FiRefreshCw className={`h-3.5 w-3.5 ${bookingsQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Main Desktop Split Layout */}
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* ========================================================================= */}
        {/* LEFT PANEL: ACTIVE BOOKING QUEUE (380px)                                 */}
        {/* ========================================================================= */}
        <div className="flex w-[390px] flex-none flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-xs dark:border-white/10 dark:bg-neutral-900/90">
          {/* Search & Tabs */}
          <div className="border-b border-slate-200/80 p-3 space-y-2 dark:border-white/10">
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking ID, customer, area..."
                className="h-8.5 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition whitespace-nowrap ${
                    statusFilter === tab
                      ? "bg-indigo-600 text-white shadow-2xs"
                      : "text-slate-500 hover:bg-slate-100 dark:text-neutral-400 dark:hover:bg-white/5"
                  }`}
                >
                  {tab === "ALL" ? "All" : tab.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Booking Cards Queue */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {bookingsQuery.isLoading && (
              <div className="space-y-2" aria-label="Loading live bookings">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="animate-pulse rounded-xl border border-slate-200/80 p-3 dark:border-white/5">
                    <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-neutral-800" />
                    <div className="mt-2 h-3 w-2/3 rounded bg-slate-100 dark:bg-neutral-800" />
                  </div>
                ))}
              </div>
            )}
            {bookingsQuery.isError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center dark:border-rose-500/20 dark:bg-rose-950/20">
                <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">Could not load bookings.</p>
                <button onClick={() => bookingsQuery.refetch()} className="mt-2 rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white">
                  Try again
                </button>
              </div>
            )}
            {filtered.map((b) => {
              const isSelected = b.id === selectedId;
              const cfg = STATUS_CONFIG[b.status];

              return (
                <motion.div
                  key={b.id}
                  layout
                  onClick={() => setSelectedId(b.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/70 shadow-md ring-2 ring-indigo-400/40 dark:border-indigo-500 dark:bg-indigo-500/10"
                      : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-white/5 dark:bg-neutral-800/60 dark:hover:border-white/15"
                  }`}
                >
                  {/* Row 1: ID, Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          b.status === "SEARCHING"
                            ? "bg-amber-500 animate-ping"
                            : b.status === "COMPLETED"
                            ? "bg-emerald-500"
                            : b.status === "CANCELLED"
                            ? "bg-rose-500"
                            : "bg-indigo-500"
                        }`}
                      />
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        #{b.bookingId}
                      </span>
                    </div>

                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.color} ${cfg.pulse ? "animate-pulse" : ""}`}>
                      {cfg.label}
                    </span>
                  </div>

                  {/* Row 2: Service Title */}
                  <p className="mt-1.5 truncate text-xs font-bold text-slate-800 dark:text-neutral-100">
                    {b.serviceName}
                  </p>

                  {/* Row 3: Customer & Created */}
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-neutral-400">
                    <span className="flex items-center gap-1 truncate max-w-[150px]">
                      <FiUser className="h-3 w-3 flex-none text-slate-400" />
                      {b.customerName}
                    </span>
                    <span className="flex items-center gap-1 truncate max-w-[170px]">
                      <FiMapPin className="h-3 w-3 flex-none text-slate-400" />
                      {b.createdLabel}
                    </span>
                  </div>

                  {/* Row 4: Assigned Provider & Schedule */}
                  <div className="mt-1.5 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[11px] dark:border-white/5">
                    {b.providerName ? (
                      <span className="flex items-center gap-1 text-slate-700 dark:text-neutral-300 font-medium">
                        <FiTool className="h-3 w-3 text-emerald-600" />
                        <span className="truncate max-w-[140px]">{b.providerName}</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold animate-pulse">
                        <FiSearch className="h-3 w-3" />
                        Finding provider...
                      </span>
                    )}

                    <span className="text-slate-400 text-[10px]">{b.scheduledLabel}</span>
                  </div>
                </motion.div>
              );
            })}

            {!bookingsQuery.isLoading && !bookingsQuery.isError && filtered.length === 0 && (
              <div className="py-12 text-center text-xs text-slate-400">
                <FiActivity className="mx-auto h-6 w-6 mb-2 opacity-50" />
                No live work orders matching filter
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="border-t border-slate-200/80 px-3.5 py-2 text-[10px] text-slate-400 dark:border-white/10 flex justify-between items-center">
            <span>Selecting a row shows booking details</span>
            <span className="font-mono font-semibold">{filtered.length} visible</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* RIGHT PANEL: SELECTED BOOKING DETAIL (no live-GPS backend exists)    */}
        {/* ========================================================================= */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
            <p className="font-bold">Live GPS map unavailable</p>
            <p className="mt-1">
              There is no tracking or map backend for admin oversight, so positions, ETAs, and
              routes are not shown. Booking facts below come from live booking records.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {selectedBooking ? (
              <motion.div
                key={selectedBooking.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/90"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      #{selectedBooking.bookingId}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {selectedBooking.serviceName} • {selectedBooking.problem}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_CONFIG[selectedBooking.status].color}`}>
                    {STATUS_CONFIG[selectedBooking.status].label}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <dt className="text-[10px] font-semibold uppercase text-slate-400">Customer</dt>
                    <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{selectedBooking.customerName}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <dt className="text-[10px] font-semibold uppercase text-slate-400">Provider</dt>
                    <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{selectedBooking.providerName ?? "Unassigned"}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <dt className="text-[10px] font-semibold uppercase text-slate-400">Scheduled</dt>
                    <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{selectedBooking.scheduledLabel}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <dt className="text-[10px] font-semibold uppercase text-slate-400">Created</dt>
                    <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{selectedBooking.createdLabel}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <dt className="text-[10px] font-semibold uppercase text-slate-400">Amount</dt>
                    <dd className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">₹{selectedBooking.totalAmount.toLocaleString("en-IN")}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                    <dt className="text-[10px] font-semibold uppercase text-slate-400">Payment</dt>
                    <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">Unknown (no payment service)</dd>
                  </div>
                </dl>
              </motion.div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-xs text-slate-400 dark:border-white/15">
                Select a booking from the queue to inspect it.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
