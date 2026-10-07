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
import toast from "react-hot-toast";

export interface HistoricalJob {
  id: string;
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
  rating: number | null; // 1 to 5, or null if cancelled
  reviewComment?: string;
  laborCharge: number;
  materialsTotal: number;
  materialsSummary: string;
  durationMinutes: number;
  beforePhoto?: string;
  afterPhoto?: string;
}

const HISTORICAL_JOBS: HistoricalJob[] = [
  {
    id: "JOB-9102",
    invoiceId: "INV-2026-8942",
    customerName: "Aarav Patel",
    customerPhone: "+91 98123 45678",
    customerAddress: "Flat 402, Lotus Greens, Sector 78, Noida",
    serviceName: "Split AC Deep Cleaning & Copper Pipe Brazing",
    category: "AC Repair",
    date: "2026-10-06",
    completedTime: "16:45 PM",
    amount: 3250,
    status: "Completed",
    rating: 5,
    reviewComment: "Superb workmanship! Fixed the leak in 2 hours and AC is cooling like brand new.",
    laborCharge: 1200,
    materialsTotal: 1750,
    materialsSummary: "R-32 gas top-up (450g), flare nuts, brass union",
    durationMinutes: 130,
    beforePhoto: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=80",
    afterPhoto: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=300&auto=format&fit=crop&q=80",
  },
  {
    id: "JOB-9098",
    invoiceId: "INV-2026-8910",
    customerName: "Pooja Verma",
    customerPhone: "+91 99887 11223",
    customerAddress: "Villa 12, Stellar Kings Court, Sector 50, Noida",
    serviceName: "Concealed Pipe Hydrostatic Leak Detection",
    category: "Plumbing",
    date: "2026-10-05",
    completedTime: "13:10 PM",
    amount: 1850,
    status: "Completed",
    rating: 4.8,
    reviewComment: "Detected the internal wall moisture point accurately without breaking unnecessary tiles.",
    laborCharge: 1100,
    materialsTotal: 650,
    materialsSummary: "Sealant epoxy putty, replacement CPVC elbow",
    durationMinutes: 90,
    beforePhoto: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=300&auto=format&fit=crop&q=80",
    afterPhoto: "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=300&auto=format&fit=crop&q=80",
  },
  {
    id: "JOB-9081",
    invoiceId: "INV-2026-8865",
    customerName: "Vikram Malhotra",
    customerPhone: "+91 97110 33445",
    customerAddress: "Tower 4, Mahagun Moderne, Sector 78, Noida",
    serviceName: "Main MCB Tripping & Inverter Wiring Overhaul",
    category: "Electrical",
    date: "2026-10-04",
    completedTime: "18:20 PM",
    amount: 2200,
    status: "Completed",
    rating: 5,
    reviewComment: "Punctual and very neat electrical cabling. Tripping problem permanently solved.",
    laborCharge: 1400,
    materialsTotal: 800,
    materialsSummary: "Schneider 40A double pole MCB & 4 sqmm copper wire",
    durationMinutes: 105,
    beforePhoto: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=300&auto=format&fit=crop&q=80",
    afterPhoto: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300&auto=format&fit=crop&q=80",
  },
  {
    id: "JOB-9075",
    invoiceId: "INV-2026-8840",
    customerName: "Sunil Kapoor",
    customerPhone: "+91 98223 99887",
    customerAddress: "Block C-24, Sector 44, Noida",
    serviceName: "RO Water Purifier Filter & Membrane Replacement",
    category: "Appliance Repair",
    date: "2026-10-03",
    completedTime: "11:30 AM",
    amount: 0,
    status: "Cancelled",
    cancellationReason: "Customer requested cancellation as landlord had already called OEM brand service.",
    rating: null,
    laborCharge: 0,
    materialsTotal: 0,
    materialsSummary: "None",
    durationMinutes: 0,
  },
  {
    id: "JOB-9062",
    invoiceId: "INV-2026-8812",
    customerName: "Meenakshi Sundaram",
    customerPhone: "+91 94440 12345",
    customerAddress: "B-103, ATS Greens Village, Sector 93A, Noida",
    serviceName: "Bathroom Shower Diverter & Jaquar Spindle Fitting",
    category: "Plumbing",
    date: "2026-10-01",
    completedTime: "15:00 PM",
    amount: 1450,
    status: "Completed",
    rating: 4.5,
    reviewComment: "Quick fix. Shower pressure is restored to full force.",
    laborCharge: 850,
    materialsTotal: 600,
    materialsSummary: "OEM Brass cartridge spindle",
    durationMinutes: 65,
  },
  {
    id: "JOB-9050",
    invoiceId: "INV-2026-8790",
    customerName: "Karan Johar",
    customerPhone: "+91 98700 55441",
    customerAddress: "A-50, Sector 15A, Noida",
    serviceName: "Window AC Compressor Capacitor Replacement",
    category: "AC Repair",
    date: "2026-09-29",
    completedTime: "14:15 PM",
    amount: 0,
    status: "Cancelled",
    cancellationReason: "Customer was unavailable at scheduled time due to sudden medical emergency.",
    rating: null,
    laborCharge: 0,
    materialsTotal: 0,
    materialsSummary: "None",
    durationMinutes: 0,
  },
  {
    id: "JOB-9041",
    invoiceId: "INV-2026-8755",
    customerName: "Ananya Deshmukh",
    customerPhone: "+91 98330 67890",
    customerAddress: "Flat 804, Eldeco Utopia, Sector 93A, Noida",
    serviceName: "Kitchen Modular Cabinet Hinge & Soft-close Fix",
    category: "Carpentry",
    date: "2026-09-28",
    completedTime: "17:40 PM",
    amount: 1650,
    status: "Completed",
    rating: 5,
    reviewComment: "Very polite technician. Aligned all 6 cabinet shutters perfectly.",
    laborCharge: 950,
    materialsTotal: 700,
    materialsSummary: "Hettich soft-close hydraulic hinges (4 pairs)",
    durationMinutes: 80,
  },
];

const CATEGORIES = [
  "All Services",
  "AC Repair",
  "Plumbing",
  "Electrical",
  "Appliance Repair",
  "Carpentry",
];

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

  // Filtered Job List
  const filteredJobs = useMemo(() => {
    return HISTORICAL_JOBS.filter((job) => {
      // Category filter
      if (selectedCategory !== "All Services" && job.category !== selectedCategory) {
        return false;
      }
      // Status filter
      if (selectedStatus !== "All Statuses" && job.status !== selectedStatus) {
        return false;
      }
      // Customer search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = job.customerName.toLowerCase().includes(q);
        const matchesId = job.id.toLowerCase().includes(q);
        const matchesService = job.serviceName.toLowerCase().includes(q);
        const matchesPhone = job.customerPhone.includes(q);
        if (!matchesName && !matchesId && !matchesService && !matchesPhone) {
          return false;
        }
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedStatus, selectedDateRange]);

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
              <span className="text-xs text-slate-400">100% Verified</span>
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
              <span className="text-xs text-slate-400">Paid out</span>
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
              <span className="text-xs text-rose-500">Low cancel rate (1.8%)</span>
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
                {CATEGORIES.map((cat) => (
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

                  {/* Financial Breakdown */}
                  <div className="rounded-2xl border border-slate-100 p-4 dark:border-white/5">
                    <h4 className="font-bold text-slate-900 dark:text-white">
                      Financial Breakdown
                    </h4>
                    <div className="mt-2 space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Labor Charge:</span>
                        <span className="font-medium">
                          ₹{activeJobModal.laborCharge.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Materials Total:</span>
                        <span className="font-medium">
                          ₹{activeJobModal.materialsTotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400 text-[11px]">
                        <span>Materials Itemized:</span>
                        <span>{activeJobModal.materialsSummary}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2 font-bold text-slate-900 dark:text-white">
                        <span>Total Paid by Customer:</span>
                        <span className="text-base text-indigo-600 dark:text-indigo-400">
                          ₹{activeJobModal.amount.toLocaleString("en-IN")}
                        </span>
                      </div>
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

                  {/* Before / After Photos if available */}
                  {activeJobModal.beforePhoto && (
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">
                        Work Verification Photos
                      </h4>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <div>
                          <p className="mb-1 text-[11px] font-semibold text-slate-400">
                            Before Service
                          </p>
                          <img
                            src={activeJobModal.beforePhoto}
                            alt="Before"
                            className="h-28 w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                          />
                        </div>
                        <div>
                          <p className="mb-1 text-[11px] font-semibold text-slate-400">
                            After Completion
                          </p>
                          <img
                            src={activeJobModal.afterPhoto}
                            alt="After"
                            className="h-28 w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                          />
                        </div>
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
                  <Link href={`/provider/invoice`}>
                    <Button
                      size="sm"
                      className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      <FiFileText className="mr-1.5 h-3.5 w-3.5" />
                      View Invoice ({activeJobModal.invoiceId})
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
