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
  ADMIN_KPIS,
  LIVE_BOOKINGS_DATA,
  PENDING_KYC_DATA,
  PROVIDER_FLEET_STATUS,
  RECENT_COMPLAINTS,
  REVENUE_TIMESERIES,
} from "@/lib/admin-mock-data";
import {
  AdminBooking,
  AdminBookingStatus,
  ProviderKycItem,
} from "@/types/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AdminLayout from "../Layout/AdminLayout";
import BookingDetailDrawer from "../Modals/BookingDetailDrawer";
import KycReviewModal from "../Modals/KycReviewModal";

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

export default function AdminDashboard() {
  // Time range for revenue chart
  const [revenueRange, setRevenueRange] = useState<
    "today" | "7d" | "30d" | "3m" | "1y"
  >("today");
  const [hoveredDataPoint, setHoveredDataPoint] = useState<number | null>(null);

  // Live Bookings Filter States
  const [bookingsList, setBookingsList] = useState<AdminBooking[]>(LIVE_BOOKINGS_DATA);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [cityFilter, setCityFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals / Drawers State
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedKycItem, setSelectedKycItem] = useState<ProviderKycItem | null>(null);
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchStatus =
        statusFilter === "ALL" || b.status === statusFilter;
      const matchCity =
        cityFilter === "ALL" || b.location.city.toLowerCase() === cityFilter.toLowerCase();
      const matchSearch =
        !searchQuery.trim() ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.providerName && b.providerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        b.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.location.area.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchCity && matchSearch;
    });
  }, [bookingsList, statusFilter, cityFilter, searchQuery]);

  // Handle booking status override
  const handleUpdateBookingStatus = (bookingId: string, newStatus: AdminBookingStatus) => {
    setBookingsList((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );
    if (selectedBooking && selectedBooking.id === bookingId) {
      setSelectedBooking({ ...selectedBooking, status: newStatus });
    }
  };

  const chartData = REVENUE_TIMESERIES[revenueRange];
  const maxGross = Math.max(...chartData.map((d) => d.grossRevenue));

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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ADMIN_KPIS.map((kpi, idx) => {
              const Icon = KPI_ICONS[kpi.iconName] || FiActivity;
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
                      <div className="flex items-center gap-1">
                        {kpi.isPositive ? (
                          <span className="flex items-center font-bold text-emerald-600 dark:text-emerald-400">
                            <FiTrendingUp className="mr-1 h-3.5 w-3.5" />
                            +{kpi.changePercent}%
                          </span>
                        ) : (
                          <span className="flex items-center font-bold text-rose-600 dark:text-rose-400">
                            <FiTrendingDown className="mr-1 h-3.5 w-3.5" />
                            {kpi.changePercent}%
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 dark:text-neutral-500 truncate max-w-[120px]">
                          {kpi.comparisonPeriod}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-400 dark:text-neutral-500">
                        {kpi.hint}
                      </span>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 2. REVENUE OVERVIEW & FINANCIAL ANALYTICS */}
        <section aria-label="Revenue and Financial Overview">
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            {/* Header with Time Switcher */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center dark:border-white/5">
              <div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Gross Marketplace Value (GMV)
                  </Badge>
                  <span className="text-xs text-slate-500">
                    Platform Take Rate: <strong>12.0%</strong>
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  Revenue Analytics & Net Earnings Projection
                </h3>
              </div>

              {/* Time Filter Tabs */}
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-neutral-800">
                {(
                  [
                    { id: "today", label: "Today" },
                    { id: "7d", label: "7 Days" },
                    { id: "30d", label: "30 Days" },
                    { id: "3m", label: "3 Months" },
                    { id: "1y", label: "1 Year" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRevenueRange(tab.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      revenueRange === tab.id
                        ? "bg-white text-indigo-700 shadow-xs dark:bg-neutral-700 dark:text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Financial Summary KPI Pills */}
            <div className="grid grid-cols-2 gap-3 py-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                <span className="text-slate-500 dark:text-neutral-400">Total GMV Booked</span>
                <p className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white">
                  ₹{chartData.reduce((acc, curr) => acc + curr.grossRevenue, 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                <span className="text-slate-500 dark:text-neutral-400">Platform Net Commission</span>
                <p className="mt-1 font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                  ₹{chartData.reduce((acc, curr) => acc + curr.netRevenue, 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                <span className="text-slate-500 dark:text-neutral-400">Total Refunds Issued</span>
                <p className="mt-1 font-mono text-base font-bold text-rose-600 dark:text-rose-400">
                  ₹{chartData.reduce((acc, curr) => acc + curr.refunds, 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                <span className="text-slate-500 dark:text-neutral-400">Total Completed Volume</span>
                <p className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {chartData.reduce((acc, curr) => acc + curr.bookingsCount, 0)} Bookings
                </p>
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <div className="relative mt-4 h-64 w-full">
              <div className="flex h-48 items-end gap-2 sm:gap-4 border-b border-slate-200/80 pt-4 dark:border-white/10">
                {chartData.map((dp, i) => {
                  const heightPercent = Math.max(
                    12,
                    Math.round((dp.grossRevenue / maxGross) * 100)
                  );
                  const isHovered = hoveredDataPoint === i;

                  return (
                    <div
                      key={dp.date}
                      onMouseEnter={() => setHoveredDataPoint(i)}
                      onMouseLeave={() => setHoveredDataPoint(null)}
                      className="group relative flex flex-1 flex-col items-center justify-end h-full cursor-pointer"
                    >
                      {/* Hover Tooltip Card */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="absolute -top-20 z-20 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-900 p-2.5 text-[11px] text-white shadow-xl dark:border-white/10 dark:bg-neutral-800"
                          >
                            <p className="font-bold text-indigo-300">{dp.date} ({dp.label})</p>
                            <p className="text-slate-200">Gross: ₹{dp.grossRevenue.toLocaleString()}</p>
                            <p className="text-emerald-300">Net Rake: ₹{dp.netRevenue.toLocaleString()}</p>
                            <p className="text-slate-400">{dp.bookingsCount} bookings</p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Bar Graphic with Net indicator */}
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[48px] rounded-t-xl transition-all duration-200 ${
                          isHovered
                            ? "bg-gradient-to-t from-indigo-600 via-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30"
                            : "bg-gradient-to-t from-indigo-500/80 to-violet-500/80 hover:from-indigo-600 hover:to-violet-600"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* X Axis Labels */}
              <div className="flex justify-between pt-2">
                {chartData.map((dp) => (
                  <span
                    key={dp.date}
                    className="flex-1 text-center font-mono text-[11px] text-slate-400 dark:text-neutral-500"
                  >
                    {dp.label}
                  </span>
                ))}
              </div>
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
                    Showing <strong>{filteredBookings.length}</strong> of {bookingsList.length} total active orders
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

                {/* City Dropdown */}
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                >
                  <option value="ALL">All Cities</option>
                  <option value="Pune">Pune</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Gurugram">Gurugram</option>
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
                  {filteredBookings.length === 0 ? (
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
                      Real-time availability telemetry across 2,180 registered partner technicians
                    </p>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                    88.9% Fleet Active
                  </Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                    <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      Online & Free
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                      {PROVIDER_FLEET_STATUS.onlineAvailable}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-center dark:border-indigo-500/20 dark:bg-indigo-950/20">
                    <span className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">
                      Busy on Job
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-indigo-900 dark:text-indigo-200">
                      {PROVIDER_FLEET_STATUS.busyOnJob}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-center dark:border-white/10 dark:bg-neutral-800/50">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-neutral-400">
                      Offline
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-slate-800 dark:text-neutral-200">
                      {PROVIDER_FLEET_STATUS.offline}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-center dark:border-rose-500/20 dark:bg-rose-950/20">
                    <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                      Pending KYC
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-rose-900 dark:text-rose-200">
                      {PROVIDER_FLEET_STATUS.pendingKyc}
                    </p>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="mt-5 space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Fleet Utilization Rate</span>
                    <span className="font-bold text-slate-900 dark:text-white">62.8%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 flex dark:bg-neutral-800">
                    <div className="h-full bg-emerald-500" style={{ width: "42%" }} />
                    <div className="h-full bg-indigo-600" style={{ width: "21%" }} />
                    <div className="h-full bg-slate-300 dark:bg-neutral-700" style={{ width: "37%" }} />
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
                    14 Pending
                  </Badge>
                </div>

                <div className="mt-4 divide-y divide-slate-100 dark:divide-white/5">
                  {PENDING_KYC_DATA.map((kyc) => (
                    <div
                      key={kyc.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-400">
                          {kyc.providerName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {kyc.providerName}
                            </span>
                            <Badge className="bg-amber-100 text-amber-800 text-[9px] dark:bg-amber-500/20 dark:text-amber-300">
                              {kyc.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">{kyc.specialty} • {kyc.city}</p>
                          <p className="text-[10px] text-slate-400">Submitted: {kyc.submittedAt}</p>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedKycItem(kyc);
                          setIsKycModalOpen(true);
                        }}
                        className="h-8 self-end sm:self-center rounded-xl bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                      >
                        <FiShield className="mr-1.5 h-3.5 w-3.5" />
                        Review Docs
                      </Button>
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
              {RECENT_COMPLAINTS.map((c) => (
                <div key={c.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                      <FiAlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          #{c.id} ({c.bookingId})
                        </span>
                        <Badge className="bg-rose-100 text-rose-800 text-[10px] dark:bg-rose-500/20 dark:text-rose-300">
                          {c.priority} PRIORITY
                        </Badge>
                        <Badge className="bg-slate-100 text-slate-700 text-[10px] dark:bg-neutral-800 dark:text-neutral-300">
                          {c.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-700 dark:text-neutral-300">
                        {c.description}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Customer: {c.customerName} • Provider: {c.providerName} • Reported {c.reportedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {c.disputedAmount && (
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        ₹{c.disputedAmount}
                      </span>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => alert(`Opening mediation panel for dispute ${c.id}`)}
                      className="h-8 rounded-lg text-xs"
                    >
                      Mediate
                    </Button>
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
        onUpdateStatus={handleUpdateBookingStatus}
      />

      {/* KYC Review Modal */}
      <KycReviewModal
        kycItem={selectedKycItem}
        isOpen={isKycModalOpen}
        onClose={() => setIsKycModalOpen(false)}
        onApprove={(id) => alert(`KYC ${id} Approved!`)}
        onReject={(id, reason) => alert(`KYC ${id} Rejected: ${reason}`)}
      />
    </AdminLayout>
  );
}
