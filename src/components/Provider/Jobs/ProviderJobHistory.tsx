// components/Provider/Jobs/ProviderJobHistory.tsx
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiEye,
  FiFileText,
  FiFilter,
  FiMapPin,
  FiPhone,
  FiSearch,
  FiStar,
  FiUser,
  FiX,
  FiXCircle,
  FiDownload,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "../Layout";
import { useProviderBookings, useBookingHistory } from "@/hooks/BookingHooks";
import { useMyProviderProfile } from "@/hooks/ProviderHooks";
import { useProviderReviews } from "@/hooks/ReviewHooks";
import { useServices } from "@/hooks/ServiceHook";
import { useQueries } from "@tanstack/react-query";
import { getBookingHistory } from "@/service/BookingService";
import type { BookingResponse } from "@/types/booking";

export interface HistoricalJob {
  id: string;
  bookingId: string;
  invoiceId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  serviceName: string;
  category: string;
  date: string;
  completedTime: string;
  amount: number;
  status: "Completed" | "Cancelled";
  cancellationReason?: string;
  rating: number | null; // 1 to 5, or null if none published
  reviewComment?: string;
  problemImageUrl?: string | null;
}

const TERMINAL_STATUSES = new Set(["COMPLETED", "CANCELLED", "REJECTED", "FAILED"]);

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

const STATUS_OPTIONS = ["All Statuses", "Completed", "Cancelled"];

const DATE_RANGES = [
  { id: "all", label: "All Time" },
  { id: "today", label: "Today" },
  { id: "this-week", label: "This Week" },
  { id: "this-month", label: "This Month" },
  { id: "last-month", label: "Last Month" },
];

export default function ProviderJobHistory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Services");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [selectedDateRange, setSelectedDateRange] = useState("all");
  const [activeJobModal, setActiveJobModal] = useState<HistoricalJob | null>(null);

  const bookingsQuery = useProviderBookings();
  const profileQuery = useMyProviderProfile();
  const servicesQuery = useServices();
  const reviewsQuery = useProviderReviews(profileQuery.data?.id ?? null);

  const serviceById = useMemo(() => {
    const map = new Map<string, { name: string; category: string }>();
    (Array.isArray(servicesQuery.data) ? servicesQuery.data : []).forEach((s) =>
      map.set(String(s.id), { name: s.name, category: s.categoryName ?? "—" })
    );
    return map;
  }, [servicesQuery.data]);

  const reviewByBookingId = useMemo(() => {
    const map = new Map<string, { rating: number; comment?: string }>();
    (reviewsQuery.data?.content ?? []).forEach((r) =>
      map.set(r.bookingId, { rating: r.rating, comment: r.comment ?? undefined })
    );
    return map;
  }, [reviewsQuery.data]);

  const terminalBookings = useMemo(
    () => (bookingsQuery.data ?? []).filter((b) => TERMINAL_STATUSES.has(b.status)),
    [bookingsQuery.data]
  );

  // Real cancellation reasons from each booking's status-history notes.
  const historyQueries = useQueries({
    queries: terminalBookings.map((b) => ({
      queryKey: ["bookings", b.id, "history"],
      queryFn: () => getBookingHistory(b.id),
      retry: 1 as const,
      staleTime: 60_000,
    })),
  });

  const jobs: HistoricalJob[] = useMemo(() => {
    const reasons = new Map<string, string>();
    terminalBookings.forEach((b, i) => {
      const history = historyQueries[i]?.data ?? [];
      const terminal = [...history].reverse().find((h) => TERMINAL_STATUSES.has(h.newStatus));
      const note = (terminal ?? [...history].reverse()[0])?.note?.trim();
      if (note) reasons.set(b.id, note);
    });
    return terminalBookings.map((b) => {
      const svc = serviceById.get(b.serviceId);
      const review = reviewByBookingId.get(b.id);
      return {
        id: b.id.slice(0, 8).toUpperCase(),
        bookingId: b.id,
        invoiceId: `BK-${b.id.slice(0, 8).toUpperCase()}`,
        customerName: `Customer ${b.customerId.slice(0, 8)}`,
        customerPhone: "—",
        customerAddress: `Address ${b.addressId.slice(0, 8)}`,
        serviceName: svc?.name ?? `Service ${b.serviceId.slice(0, 8)}`,
        category: svc?.category ?? "—",
        date: formatDate(b.scheduledAt),
        completedTime: formatTime(b.updatedAt),
        amount: b.finalPrice ?? b.estimatedPrice ?? 0,
        status: (b.status === "COMPLETED" ? "Completed" : "Cancelled") as HistoricalJob["status"],
        cancellationReason: b.status === "COMPLETED" ? undefined : reasons.get(b.id) ?? "Reason not recorded",
        rating: review?.rating ?? null,
        reviewComment: review?.comment,
        problemImageUrl: b.problemImageUrl,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminalBookings, serviceById, reviewByBookingId, historyQueries]);

  const categories = useMemo(
    () => ["All Services", ...Array.from(new Set(jobs.map((j) => j.category)))],
    [jobs]
  );

  // Filtered Job List (real fields; date ranges computed from actual dates)
  const filteredJobs = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekStart = todayStart - 6 * 86400000;
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    return jobs.filter((job) => {
      if (selectedCategory !== "All Services" && job.category !== selectedCategory) return false;
      if (selectedStatus !== "All Statuses" && job.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const src = terminalBookings.find((b) => b.id === job.bookingId);
        const haystack = `${job.customerName} ${job.id} ${job.serviceName} ${src?.customerId ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (selectedDateRange !== "all") {
        const src = terminalBookings.find((b) => b.id === job.bookingId);
        const t = src ? new Date(src.updatedAt).getTime() : 0;
        if (selectedDateRange === "today" && t < todayStart) return false;
        if (selectedDateRange === "this-week" && t < weekStart) return false;
        if (selectedDateRange === "this-month" && t < monthStart) return false;
        if (selectedDateRange === "last-month" && (t < lastMonthStart || t >= monthStart)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, searchQuery, selectedCategory, selectedStatus, selectedDateRange, terminalBookings]);

  const totalEarnedInHistory = useMemo(() => {
    return filteredJobs
      .filter((j) => j.status === "Completed")
      .reduce((sum, j) => sum + j.amount, 0);
  }, [filteredJobs]);

  const completedCount = useMemo(
    () => filteredJobs.filter((j) => j.status === "Completed").length,
    [filteredJobs]
  );

  const cancelledCount = useMemo(
    () => filteredJobs.filter((j) => j.status === "Cancelled").length,
    [filteredJobs]
  );

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Job History & Records
              </h1>
              <Badge className="bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-neutral-200">
                {filteredJobs.length} Jobs
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
              Complete historical record of all completed work orders, cancelled jobs, customer feedback, and invoices.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/provider/jobs">
              <Button variant="outline" size="sm" className="rounded-xl">
                Active Jobs
              </Button>
            </Link>
            <Link href="/provider/invoice">
              <Button size="sm" className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">
                <FiFileText className="mr-1.5 h-4 w-4" />
                Invoices
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500">
              Completed Jobs (Filtered)
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-emerald-600">
                {completedCount}
              </span>
              <span className="text-xs text-slate-400">Live records</span>
            </div>
          </Card>

          <Card className="rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500">
              Total Revenue Generated
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                ₹{totalEarnedInHistory.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-slate-400">Recorded amounts</span>
            </div>
          </Card>

          <Card className="rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500">
              Cancelled / Dropped Jobs
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-700 dark:text-neutral-300">
                {cancelledCount}
              </span>
              <span className="text-xs text-slate-400">Live records</span>
            </div>
          </Card>
        </div>

        {/* FILTERS & SEARCH ROW */}
        <Card className="gap-4 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
          <div className="grid gap-3 md:grid-cols-4">
            {/* Customer & Job Search */}
            <div className="relative md:col-span-1">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search customer, ID, or job..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-neutral-800"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <FiX className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Service filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-white/10 dark:bg-neutral-800"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-white/10 dark:bg-neutral-800"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Date filter */}
            <div>
              <select
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-white/10 dark:bg-neutral-800"
              >
                {DATE_RANGES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* JOBS LISTING */}
        <div className="space-y-3">
          {filteredJobs.map((job) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="group rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm transition hover:border-indigo-300 dark:border-white/10 dark:bg-neutral-900/80"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                {/* Left: Customer & Service info */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {job.id}
                    </span>
                    <Badge className="bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-300">
                      {job.category}
                    </Badge>
                    {job.status === "Completed" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <FiCheckCircle className="h-3 w-3" /> Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                        <FiXCircle className="h-3 w-3" /> Cancelled
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {job.serviceName}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-neutral-400">
                    <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-neutral-300">
                      <FiUser className="h-3.5 w-3.5" /> {job.customerName}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiCalendar className="h-3.5 w-3.5" /> {job.date} at {job.completedTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiMapPin className="h-3.5 w-3.5" /> {job.customerAddress}
                    </span>
                  </div>
                </div>

                {/* Right: Amount, Rating & Action */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {job.status === "Completed"
                        ? `₹${job.amount.toLocaleString("en-IN")}`
                        : "₹0"}
                    </p>
                    {job.rating ? (
                      <div className="flex items-center justify-end gap-1 text-xs font-semibold text-amber-500">
                        <FiStar className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{job.rating} / 5</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">No rating</span>
                    )}
                  </div>

                  <Button
                    onClick={() => setActiveJobModal(job)}
                    size="sm"
                    variant="outline"
                    className="gap-1.5 rounded-xl border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-neutral-800"
                  >
                    <FiEye className="h-3.5 w-3.5" />
                    View Details
                  </Button>
                </div>
              </div>

              {job.cancellationReason && (
                <div className="mt-3 rounded-xl bg-rose-50/60 p-2.5 text-xs text-rose-800 dark:bg-rose-950/20 dark:text-rose-300">
                  <span className="font-semibold">Cancellation Reason: </span>
                  {job.cancellationReason}
                </div>
              )}
            </motion.div>
          ))}

          {filteredJobs.length === 0 && (
            <Card className="py-12 text-center rounded-2xl border-dashed">
              <p className="text-sm font-semibold text-slate-500">
                No jobs match the current filter criteria.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All Services");
                  setSelectedStatus("All Statuses");
                }}
                className="mt-2 text-xs font-medium text-indigo-600 underline"
              >
                Reset Filters
              </button>
            </Card>
          )}
        </div>

        {/* MODAL: VIEW DETAILS */}
        <AnimatePresence>
          {activeJobModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b pb-4 dark:border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold">
                        Job Record: {activeJobModal.id}
                      </h3>
                      <Badge
                        className={
                          activeJobModal.status === "Completed"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                        }
                      >
                        {activeJobModal.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      Executed on {activeJobModal.date} at {activeJobModal.completedTime}
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveJobModal(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                {/* Body Details */}
                <div className="mt-4 space-y-5 text-xs">
                  {/* Customer Block */}
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-neutral-800/50">
                    <h4 className="font-bold text-slate-900 dark:text-white">
                      Customer Information
                    </h4>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div>
                        <span className="text-slate-400">Customer Name:</span>{" "}
                        <span className="font-semibold text-slate-800 dark:text-neutral-200">
                          {activeJobModal.customerName}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Phone:</span>{" "}
                        <span className="font-semibold text-slate-800 dark:text-neutral-200">
                          {activeJobModal.customerPhone}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-slate-400">Address:</span>{" "}
                        <span className="font-semibold text-slate-800 dark:text-neutral-200">
                          {activeJobModal.customerAddress}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Breakdown (recorded amounts only) */}
                  <div className="rounded-2xl border border-slate-100 p-4 dark:border-white/5">
                    <h4 className="font-bold text-slate-900 dark:text-white">
                      Recorded Amount
                    </h4>
                    <div className="mt-2 space-y-1.5">
                      <div className="flex justify-between border-t pt-2 font-bold text-slate-900 dark:text-white">
                        <span>Recorded price:</span>
                        <span className="text-base text-indigo-600 dark:text-indigo-400">
                          ₹{activeJobModal.amount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Booking estimate/final price. Labor/material splits and payouts are not tracked.
                      </p>
                    </div>
                  </div>

                  {/* Customer Review if completed */}
                  {activeJobModal.rating && (
                    <div className="rounded-2xl border border-amber-200/60 bg-amber-50/50 p-4 dark:border-amber-600/20 dark:bg-amber-950/20">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-amber-950 dark:text-amber-200">
                          Customer Feedback & Rating
                        </h4>
                        <div className="flex items-center gap-1 font-bold text-amber-600">
                          <FiStar className="fill-amber-500 text-amber-500" />
                          <span>{activeJobModal.rating} / 5.0</span>
                        </div>
                      </div>
                      <p className="mt-2 text-xs italic text-amber-900 dark:text-amber-300">
                        "{activeJobModal.reviewComment}"
                      </p>
                    </div>
                  )}

                  {/* Problem photo if the customer attached one */}
                  {activeJobModal.problemImageUrl && (
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">
                        Problem Photo
                      </h4>
                      <div className="mt-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeJobModal.problemImageUrl}
                          alt="Problem"
                          className="h-28 w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Buttons */}
                <div className="mt-6 flex flex-wrap justify-end gap-2 border-t pt-4 dark:border-white/10">
                  <Button
                    onClick={() => setActiveJobModal(null)}
                    variant="ghost"
                    size="sm"
                  >
                    Close
                  </Button>
                  <Link href={`/provider/requestdetails?id=${activeJobModal.bookingId}`}>
                    <Button
                      size="sm"
                      className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      <FiFileText className="mr-1.5 h-3.5 w-3.5" />
                      View Booking ({activeJobModal.invoiceId})
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </ProviderLayout>
  );
}
