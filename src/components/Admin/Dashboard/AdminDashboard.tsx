// components/Admin/Dashboard/AdminDashboard.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiActivity,
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowRight,
  FiBarChart2,
  FiBriefcase,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiDollarSign,
  FiDownload,
  FiEye,
  FiFilter,
  FiGrid,
  FiHelpCircle,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiTool,
  FiTrendingDown,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
  FiX,
  FiZap,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import {
  AdminBooking,
  AdminBookingStatus,
} from "@/types/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AdminLayout from "../Layout/AdminLayout";
import BookingDetailDrawer from "../Modals/BookingDetailDrawer";
import { useAdminBookings } from "@/hooks/AdminHooks";
import { useAllProviders } from "@/hooks/ProviderHooks";
import { useAllCustomerProfiles } from "@/hooks/customerHooks";
import { useServices } from "@/hooks/ServiceHook";
import { useCategories } from "@/hooks/CategoryHook";
import { useAdminPayments } from "@/hooks/PaymentHooks";
import { useReviewReports } from "@/hooks/AdminHooks";
import type { BookingResponse } from "@/types/booking";

// Map KPI icon names to React Icons
const KPI_ICONS: Record<string, IconType> = {
  FiDollarSign,
  FiTrendingUp,
  FiCalendar,
  FiActivity,
  FiUsers,
  FiBriefcase,
  FiShield,
  FiAlertTriangle,
};

const BOOKING_TO_ADMIN_STATUS: Record<string, AdminBookingStatus> = {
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

function toAdminBooking(b: BookingResponse): AdminBooking {
  const amount = b.finalPrice ?? b.estimatedPrice ?? 0;
  const scheduled = new Date(b.scheduledAt);
  return {
    id: b.id.slice(0, 8).toUpperCase(),
    customerName: `Customer ${b.customerId.slice(0, 8)}`,
    customerPhone: "—",
    customerRating: 0,
    providerName: b.providerId ? `Provider ${b.providerId.slice(0, 8)}` : null,
    providerPhone: null,
    providerRating: 0,
    serviceId: b.serviceId,
    serviceName: `Service ${b.serviceId.slice(0, 8)}`,
    category: "—",
    location: {
      address: `Address ${b.addressId.slice(0, 8)}`,
      area: "—",
      city: "—",
      pincode: "—",
    },
    status: BOOKING_TO_ADMIN_STATUS[b.status] ?? "SEARCHING",
    baseAmount: amount,
    extraMaterialsAmount: 0,
    taxAmount: 0,
    discountAmount: 0,
    totalAmount: amount,
    platformFee: 0,
    providerPayout: 0,
    paymentMethod: "CASH_ON_SERVICE",
    // No payment service exists: every booking shows PENDING (see banner).
    paymentStatus: "PENDING",
    scheduledTime: Number.isNaN(scheduled.getTime())
      ? "—"
      : scheduled.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }),
    createdAt: b.createdAt,
    notes: b.problemDescription ?? "",
  };
}

interface LiveKpi {
  id: string;
  label: string;
  value: string;
  hint: string;
  icon: IconType;
  accentGradient: string;
}

export default function AdminDashboard() {
  const bookingsQuery = useAdminBookings();
  const providersQuery = useAllProviders();
  const customersQuery = useAllCustomerProfiles();
  const servicesQuery = useServices();
  const categoriesQuery = useCategories();
  const paymentsQuery = useAdminPayments();
  const reportsQuery = useReviewReports("PENDING");

  const bookingsList = useMemo<AdminBooking[]>(
    () => (bookingsQuery.data ?? []).map(toAdminBooking),
    [bookingsQuery.data]
  );
  const providers = useMemo(() => providersQuery.data ?? [], [providersQuery.data]);
  const payments = useMemo(() => paymentsQuery.data ?? [], [paymentsQuery.data]);

  const totalRevenue = useMemo(() => {
    return payments
      .filter((p) => p.status === "SUCCESS")
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }, [payments]);

  // Live Bookings Filter States
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals / Drawers State
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchStatus =
        statusFilter === "ALL" || b.status === statusFilter;
      const matchSearch =
        !searchQuery.trim() ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.providerName && b.providerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        b.serviceName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [bookingsList, statusFilter, searchQuery]);

  const byStatus = (status: AdminBookingStatus) => bookingsList.filter((b) => b.status === status).length;
  const pendingKyc = providers.filter((p) => (p.verificationStatus ?? "PENDING") === "PENDING");
  const availableProviders = providers.filter((p) => p.availability).length;

  const kpis: LiveKpi[] = [
    { id: "revenue", label: "Platform Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, hint: "Settled payments", icon: FiDollarSign, accentGradient: "from-emerald-500 to-teal-600" },
    { id: "bookings", label: "Total Bookings", value: String(bookingsList.length), hint: "Live booking records", icon: FiCalendar, accentGradient: "from-indigo-500 to-violet-600" },
    { id: "completed", label: "Completed", value: String(byStatus("COMPLETED")), hint: "Finished services", icon: FiCheckCircle, accentGradient: "from-emerald-500 to-teal-600" },
    { id: "inflight", label: "In Progress", value: String(byStatus("ASSIGNED") + byStatus("ON_THE_WAY") + byStatus("ARRIVED") + byStatus("IN_PROGRESS")), hint: "Active right now", icon: FiActivity, accentGradient: "from-blue-500 to-cyan-600" },
    { id: "cancelled", label: "Cancelled", value: String(byStatus("CANCELLED")), hint: "Cancelled / failed", icon: FiX, accentGradient: "from-rose-500 to-pink-600" },
    { id: "customers", label: "Customers", value: String(customersQuery.data?.length ?? 0), hint: "Registered profiles", icon: FiUsers, accentGradient: "from-sky-500 to-blue-600" },
    { id: "providers", label: "Providers", value: String(providers.length), hint: "Registered profiles", icon: FiBriefcase, accentGradient: "from-violet-500 to-purple-600" },
    { id: "kyc", label: "Pending KYC", value: String(pendingKyc.length), hint: "Awaiting verification", icon: FiShield, accentGradient: "from-amber-500 to-orange-600" },
    { id: "services", label: "Services", value: String(Array.isArray(servicesQuery.data) ? servicesQuery.data.length : 0), hint: "Catalog entries", icon: FiTool, accentGradient: "from-teal-500 to-emerald-600" },
    { id: "categories", label: "Categories", value: String(Array.isArray(categoriesQuery.data) ? categoriesQuery.data.length : 0), hint: "Active categories", icon: FiGrid, accentGradient: "from-cyan-500 to-blue-600" },
  ];

  const queriesLoading = bookingsQuery.isLoading || providersQuery.isLoading || customersQuery.isLoading || paymentsQuery.isLoading;
  const queriesError = bookingsQuery.isError || providersQuery.isError || customersQuery.isError;
  const refetchAll = () => {
    bookingsQuery.refetch();
    providersQuery.refetch();
    customersQuery.refetch();
    servicesQuery.refetch();
    categoriesQuery.refetch();
    paymentsQuery.refetch();
    reportsQuery.refetch();
  };

  const getStatusBadgeStyle = (status: AdminBookingStatus) => {
    switch (status) {
      case "SEARCHING":
        return {
          badge: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/20",
          icon: FiSearch,
          label: "Searching",
        };
      case "ASSIGNED":
        return {
          badge: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/20",
          icon: FiUserCheck,
          label: "Assigned",
        };
      case "ON_THE_WAY":
        return {
          badge: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/20",
          icon: FiNavigation,
          label: "On the Way",
        };
      case "ARRIVED":
        return {
          badge: "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/20",
          icon: FiMapPin,
          label: "Arrived",
        };
      case "IN_PROGRESS":
        return {
          badge: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/20",
          icon: FiTool,
          label: "In Progress",
        };
      case "COMPLETED":
        return {
          badge: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20",
          icon: FiCheckCircle,
          label: "Completed",
        };
      case "CANCELLED":
        return {
          badge: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/20",
          icon: FiX,
          label: "Cancelled",
        };
      default:
        return {
          badge: "bg-slate-100 text-slate-800 border-slate-200",
          icon: FiActivity,
          label: status,
        };
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Top Welcome & Quick Telemetry Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Live Operations Engine • All 5 Metro Clusters Active
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Marketplace Command Center
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Real-time monitoring across customer bookings, active provider fleet, financial settlements, and dispute queues.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => alert("Refreshed real-time telemetry pipelines")}
              className="h-9 rounded-xl border-slate-200 text-xs font-semibold dark:border-white/10"
            >
              <FiRefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Sync Feeds
            </Button>
            <Link href="/admin/live-bookings">
              <Button
                size="sm"
                className="h-9 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700"
              >
                <FiActivity className="mr-1.5 h-3.5 w-3.5" />
                Live Dispatch Map
              </Button>
            </Link>
          </div>
        </div>

        {/* 1. OVERVIEW — HIGH-LEVEL KPI CARDS GRID */}
        <section aria-label="Executive KPI Overview">
          {queriesLoading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading statistics">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-slate-200/80 bg-white/90 p-5 dark:border-white/10 dark:bg-neutral-900/80">
                  <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-neutral-800" />
                  <div className="mt-3 h-7 w-1/3 rounded bg-slate-200 dark:bg-neutral-800" />
                </div>
              ))}
            </div>
          )}
          {queriesError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
              <p className="font-bold">Could not load dashboard statistics.</p>
              <p className="mt-1">Check that the backend services are running.</p>
              <button onClick={refetchAll} className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white">
                Try again
              </button>
            </div>
          )}
          {!queriesLoading && !queriesError && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <motion.div
                  key={kpi.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                >
                  <Card className="relative overflow-hidden border border-slate-200/80 bg-white/90 p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                          {kpi.label}
                        </p>
                        <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                          {kpi.value}
                        </h3>
                      </div>
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${kpi.accentGradient} text-white shadow-md`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/5">
                      <span className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                        Live
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 dark:text-neutral-500">
                        {kpi.hint}
                      </span>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
          )}
        </section>

        {/* 2. REVENUE & FINANCIAL OVERVIEW */}
        <section aria-label="Revenue and Financial Overview">
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Settled Financial Overview
                  </Badge>
                  <span className="text-xs text-slate-500">Live Gateway Telemetry</span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  Marketplace GMV & Transaction Health
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                  Total settled GMV: <strong className="text-slate-900 dark:text-white">₹{totalRevenue.toLocaleString("en-IN")}</strong> across <strong className="text-slate-900 dark:text-white">{payments.filter((p) => p.status === "SUCCESS").length}</strong> successful transactions.
                </p>
              </div>
              <Link href="/admin/revenue">
                <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700">
                  View Financial Ledger <FiArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </Card>
        </section>

{/* 3. LIVE BOOKINGS MONITOR TABLE */}
        <section aria-label="Live Active Bookings Management">
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            {/* Table Header & Controls */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center dark:border-white/5">
              <div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-indigo-100 text-indigo-700 font-bold dark:bg-indigo-500/20 dark:text-indigo-300">
                    Live Operations Monitor
                  </Badge>
                  <span className="text-xs text-slate-500">
                    Showing <strong>{filteredBookings.length}</strong> of {bookingsList.length} total orders
                    {bookingsQuery.isFetching && " (refreshing...)"}
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  Real-time Booking Dispatch & Fulfillment
                </h3>
              </div>

              {/* Filter Controls Bar */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Search in table */}
                <div className="relative">
                  <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter ID, customer, provider..."
                    className="h-9 w-48 sm:w-60 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                {/* Status Dropdown */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SEARCHING">Searching</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="ON_THE_WAY">On the Way</option>
                  <option value="ARRIVED">Arrived</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Dense Data Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Service & Category</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Schedule / Time</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {bookingsQuery.isLoading && (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-xs text-slate-400">
                        Loading live booking records...
                      </td>
                    </tr>
                  )}
                  {bookingsQuery.isError && (
                    <tr>
                      <td colSpan={9} className="py-8 text-center">
                        <p className="text-xs font-bold text-rose-600">Could not load bookings.</p>
                        <button onClick={() => bookingsQuery.refetch()} className="mt-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">
                          Try again
                        </button>
                      </td>
                    </tr>
                  )}
                  {!bookingsQuery.isLoading && !bookingsQuery.isError && filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-400">
                        No bookings match your selected filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => {
                      const statusBadge = getStatusBadgeStyle(b.status);
                      const StatusIcon = statusBadge.icon;

                      return (
                        <tr
                          key={b.id}
                          className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                        >
                          {/* ID */}
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                            #{b.id}
                          </td>

                          {/* Customer */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-300">
                                {b.customerName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white truncate max-w-[130px]">
                                  {b.customerName}
                                </p>
                                <p className="text-[10px] text-slate-400">{b.customerPhone}</p>
                              </div>
                            </div>
                          </td>

                          {/* Provider */}
                          <td className="py-3.5 px-4">
                            {b.providerName ? (
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 font-bold dark:bg-emerald-500/15 dark:text-emerald-300">
                                  {b.providerName.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900 dark:text-white truncate max-w-[130px]">
                                    {b.providerName}
                                  </p>
                                  <p className="text-[10px] text-slate-400">⭐ {b.providerRating}</p>
                                </div>
                              </div>
                            ) : (
                              <span className="font-medium text-amber-600 dark:text-amber-400">
                                Dispatching...
                              </span>
                            )}
                          </td>

                          {/* Service */}
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900 dark:text-white truncate max-w-[180px]">
                              {b.serviceName}
                            </p>
                            <span className="text-[10px] text-slate-400">{b.category}</span>
                          </td>

                          {/* Location */}
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-800 dark:text-neutral-200 truncate max-w-[140px]">
                              {b.location.area}
                            </p>
                            <span className="text-[10px] text-slate-400">{b.location.city}</span>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <Badge className={`flex items-center gap-1.5 w-fit ${statusBadge.badge}`}>
                              <StatusIcon className="h-3 w-3" />
                              <span>{statusBadge.label}</span>
                            </Badge>
                          </td>

                          {/* Amount */}
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                            ₹{b.totalAmount.toLocaleString()}
                          </td>

                          {/* Time */}
                          <td className="py-3.5 px-4 text-slate-600 dark:text-neutral-400 whitespace-nowrap text-[11px]">
                            {b.scheduledTime}
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedBooking(b);
                                setIsDrawerOpen(true);
                              }}
                              className="h-7 rounded-lg px-2.5 text-xs font-semibold"
                            >
                              <FiEye className="mr-1 h-3 w-3" />
                              Inspect
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        {/* 4. ACTIVE PROVIDERS & KYC QUEUE DUAL GRID */}
        <section aria-label="Fleet and Compliance Verification">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Active Provider Fleet Breakdown */}
            <div className="lg:col-span-6">
              <Card className="h-full border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Active Provider Fleet Health
                    </h3>
                    <p className="text-xs text-slate-500">
                      Live availability across {providers.length} registered partner technicians
                    </p>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                    {providers.length > 0 ? Math.round((availableProviders / providers.length) * 100) : 0}% Fleet Active
                  </Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                    <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      Online & Free
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                      {availableProviders}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-center dark:border-indigo-500/20 dark:bg-indigo-950/20">
                    <span className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">
                      Total Providers
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-indigo-900 dark:text-indigo-200">
                      {providers.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-center dark:border-white/10 dark:bg-neutral-800/50">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-neutral-400">
                      Offline
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-slate-800 dark:text-neutral-200">
                      {providers.length - availableProviders}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-center dark:border-rose-500/20 dark:bg-rose-950/20">
                    <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                      Pending KYC
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-rose-900 dark:text-rose-200">
                      {pendingKyc.length}
                    </p>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="mt-5 space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Fleet Availability Rate</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {providers.length > 0 ? Math.round((availableProviders / providers.length) * 100) : 0}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 flex dark:bg-neutral-800">
                    <div className="h-full bg-emerald-500" style={{ width: `${providers.length > 0 ? Math.round((availableProviders / providers.length) * 100) : 0}%` }} />
                  </div>
                </div>
              </Card>
            </div>

            {/* Right: Pending KYC Verifications Queue */}
            <div className="lg:col-span-6">
              <Card className="h-full border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Pending Provider KYC Verification Queue
                    </h3>
                    <p className="text-xs text-slate-500">
                      Aadhaar, trade license and background check reviews
                    </p>
                  </div>
                  <Badge className="bg-rose-500 text-white text-[10px] font-bold">
                    {pendingKyc.length} Pending
                  </Badge>
                </div>

                <div className="mt-4 divide-y divide-slate-100 dark:divide-white/5">
                  {providersQuery.isLoading && (
                    <p className="py-6 text-center text-xs text-slate-400">Loading verification queue...</p>
                  )}
                  {!providersQuery.isLoading && pendingKyc.length === 0 && (
                    <p className="py-6 text-center text-xs text-slate-400">No pending verifications. The queue is clear.</p>
                  )}
                  {pendingKyc.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-400">
                          {(p.firstName?.charAt(0) || "P").toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {p.firstName} {p.lastName}
                            </span>
                            <Badge className="bg-amber-100 text-amber-800 text-[9px] dark:bg-amber-500/20 dark:text-amber-300">
                              {p.verificationStatus}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">{p.phone || "No phone on file"}</p>
                          <p className="text-[10px] text-slate-400">
                            Profile {p.id.slice(0, 8)} • Joined {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </p>
                        </div>
                      </div>

                      <Link href="/admin/verification">
                        <Button
                          size="sm"
                          className="h-8 self-end sm:self-center rounded-xl bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                        >
                          <FiShield className="mr-1.5 h-3.5 w-3.5" />
                          Review Docs
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* 5. RECENT COMPLAINTS & ESCALATIONS */}
        <section aria-label="Complaints and Disputes">
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Active Complaints & Mediation Escalations
                </h3>
                <p className="text-xs text-slate-500">
                  Customer & provider disputes requiring executive oversight
                </p>
              </div>
              <Link href="/admin/complaints">
                <Button size="sm" variant="outline" className="h-8 rounded-xl text-xs font-semibold">
                  View All Complaints →
                </Button>
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-white/5">
              {reportsQuery.isLoading && (
                <p className="py-6 text-center text-xs text-slate-400">Loading review reports...</p>
              )}
              {!reportsQuery.isLoading && (reportsQuery.data?.content.length ?? 0) === 0 && (
                <p className="py-6 text-center text-xs text-slate-400">No pending review reports. Nothing needs mediation.</p>
              )}
              {(reportsQuery.data?.content ?? []).slice(0, 5).map((r) => (
                <div key={r.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                      <FiAlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          #{r.id.slice(0, 8)} ({r.reviewId.slice(0, 8)})
                        </span>
                        <Badge className="bg-rose-100 text-rose-800 text-[10px] dark:bg-rose-500/20 dark:text-rose-300">
                          {r.status} PRIORITY
                        </Badge>
                        <Badge className="bg-slate-100 text-slate-700 text-[10px] dark:bg-neutral-800 dark:text-neutral-300">
                          {r.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-700 dark:text-neutral-300">
                        {r.reason}{r.description ? ` — ${r.description}` : ""}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Review: {r.reviewId.slice(0, 8)} • Reported {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Link href="/admin/complaints">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-lg text-xs"
                      >
                        Mediate
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>

      {/* Booking Details Drawer */}
      <BookingDetailDrawer
        booking={selectedBooking}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </AdminLayout>
  );
}
