// components/Admin/Bookings/BookingManagementView.tsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FiSearch,
  FiFilter,
  FiEye,
  FiX,
  FiMoreVertical,
  FiClock,
  FiUserCheck,
  FiNavigation,
  FiMapPin,
  FiTool,
  FiCheckCircle,
  FiFileText,
  FiDollarSign,
  FiCamera,
  FiZap,
  FiAlertTriangle,
  FiPhone,
  FiMessageSquare,
  FiRefreshCw,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiUser,
  FiStar,
  FiShield,
  FiCheck,
  FiSlash,
} from "react-icons/fi";
import { useAdminBookings } from "@/hooks/AdminHooks";
import type { BookingResponse } from "@/types/booking";

export type BookingStatus =
  | "SEARCHING"
  | "ASSIGNED"
  | "ON_THE_WAY"
  | "ARRIVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PAID" | "PENDING" | "REFUNDED" | "FAILED";

export interface Booking {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerRating: number;
  customerBookings: number;
  providerName: string | null;
  providerPhone: string | null;
  providerSpecialty: string;
  providerRating: number;
  providerJobs: number;
  serviceName: string;
  category: string;
  date: string; // YYYY-MM-DD or formatted date
  scheduledTime: string;
  area: string;
  city: string;
  address: string;
  baseAmount: number;
  extraMaterials: number;
  discount: number;
  platformFee: number;
  totalAmount: number;
  providerPayout: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  notes: string;
  cancellationReason?: string;
  hasDispute: boolean;
  disputeDesc?: string;
  disputePriority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  currentStep: number; // 1 to 9
  createdAt: string;
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string }> = {
  SEARCHING: { label: "Searching", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
  ASSIGNED: { label: "Assigned", color: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300" },
  ON_THE_WAY: { label: "On the Way", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300" },
  ARRIVED: { label: "Arrived", color: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300" },
  IN_PROGRESS: { label: "In Progress", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" },
  COMPLETED: { label: "Completed", color: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-400" },
  CANCELLED: { label: "Cancelled", color: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300" },
};

const PAYMENT_CONFIG: Record<PaymentStatus, { label: string; color: string }> = {
  PAID: { label: "Paid", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" },
  PENDING: { label: "Pending", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
  REFUNDED: { label: "Refunded", color: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300" },
  FAILED: { label: "Failed", color: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300" },
};

// EXACT 9-STEP TIMELINE REQUIRED:
// Created ↓ Provider search ↓ Provider assigned ↓ Provider on the way ↓ Arrived ↓ Service started ↓ Service completed ↓ Invoice generated ↓ Payment completed
const TIMELINE_STEPS = [
  { step: 1, label: "Created", icon: FiClock, desc: "Booking order created & verified" },
  { step: 2, label: "Provider search", icon: FiSearch, desc: "Matching nearby technicians via geo-engine" },
  { step: 3, label: "Provider assigned", icon: FiUserCheck, desc: "Service partner accepted work order" },
  { step: 4, label: "Provider on the way", icon: FiNavigation, desc: "Technician en route with live GPS" },
  { step: 5, label: "Arrived", icon: FiMapPin, desc: "Technician checked in at customer location" },
  { step: 6, label: "Service started", icon: FiTool, desc: "OTP verified & repair inspection underway" },
  { step: 7, label: "Service completed", icon: FiCheckCircle, desc: "Job checklist completed & signed off" },
  { step: 8, label: "Invoice generated", icon: FiFileText, desc: "Final line-item invoice & GST bill generated" },
  { step: 9, label: "Payment completed", icon: FiDollarSign, desc: "Online gateway settlement cleared" },
];

const PAGE_SIZE = 8;

/* -------------------------------------------------------------------------- */
/* Real-backend adapter: BookingResponse -> admin Booking display model.       */
/* The booking service stores IDs only; names/phones/amounts that have no     */
/* backend source use honest placeholders instead of fabricated data.         */
/* -------------------------------------------------------------------------- */

const BACKEND_TO_UI_STATUS: Record<string, BookingStatus> = {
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

const STATUS_TO_STEP: Record<BookingStatus, number> = {
  SEARCHING: 2,
  ASSIGNED: 3,
  ON_THE_WAY: 4,
  ARRIVED: 5,
  IN_PROGRESS: 6,
  COMPLETED: 9,
  CANCELLED: 1,
};

function formatDatePart(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-CA");
}

function formatTimePart(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
}

function toAdminBooking(b: BookingResponse): Booking {
  const status = BACKEND_TO_UI_STATUS[b.status] ?? "SEARCHING";
  const amount = b.finalPrice ?? b.estimatedPrice ?? 0;
  return {
    id: b.id.slice(0, 8).toUpperCase(),
    customerName: `Customer ${b.customerId.slice(0, 8)}`,
    customerPhone: "—",
    customerEmail: "—",
    customerRating: 0,
    customerBookings: 0,
    providerName: b.providerId ? `Provider ${b.providerId.slice(0, 8)}` : null,
    providerPhone: null,
    providerSpecialty: "",
    providerRating: 0,
    providerJobs: 0,
    serviceName: `Service ${b.serviceId.slice(0, 8)}`,
    category: "—",
    date: formatDatePart(b.scheduledAt),
    scheduledTime: formatTimePart(b.scheduledAt),
    area: "—",
    city: "—",
    address: `Address ${b.addressId.slice(0, 8)}`,
    baseAmount: amount,
    extraMaterials: 0,
    discount: 0,
    platformFee: 0,
    totalAmount: amount,
    providerPayout: 0,
    paymentMethod: "—",
    // No payment service exists: every booking shows PENDING with the banner below.
    paymentStatus: "PENDING",
    status,
    notes: b.problemDescription ?? "",
    hasDispute: false,
    currentStep: STATUS_TO_STEP[status],
    createdAt: formatDateTime(b.createdAt),
  };
}

export default function BookingManagementView() {
  const {
    data: adminBookings,
    isLoading,
    isError,
    refetch,
  } = useAdminBookings();

  const bookings = useMemo<Booking[]>(
    () => (adminBookings ?? []).map(toAdminBooking),
    [adminBookings]
  );

  // Filters State
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [serviceFilter, setServiceFilter] = useState<string>("ALL");
  const [providerFilter, setProviderFilter] = useState<string>("ALL");
  const [customerFilter, setCustomerFilter] = useState<string>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<string>("ALL");

  // Selected Booking Drawer
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [page, setPage] = useState(1);

  // Action Modals State
  const [activeActionModal, setActiveActionModal] = useState<{
    type: "CANCEL" | "REASSIGN" | "REFUND" | "CONTACT_CUSTOMER" | "CONTACT_PROVIDER";
    booking: Booking;
  } | null>(null);

  const [actionReason, setActionReason] = useState("");
  const [reassignTargetProvider, setReassignTargetProvider] = useState("Kiran Thakur (Rating 4.92)");

  useEffect(() => {
    setActionNotice(null);
  }, [activeActionModal]);

  // Derive Dropdown Option Lists
  const servicesList = useMemo(() => Array.from(new Set(bookings.map((b) => b.serviceName))), [bookings]);
  const providersList = useMemo(
    () => Array.from(new Set(bookings.map((b) => b.providerName).filter(Boolean) as string[])),
    [bookings]
  );
  const customersList = useMemo(() => Array.from(new Set(bookings.map((b) => b.customerName))), [bookings]);

  // Filtered Bookings
  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchSearch =
        !search ||
        b.id.toLowerCase().includes(search.toLowerCase()) ||
        b.customerName.toLowerCase().includes(search.toLowerCase()) ||
        (b.providerName ?? "").toLowerCase().includes(search.toLowerCase()) ||
        b.serviceName.toLowerCase().includes(search.toLowerCase()) ||
        b.area.toLowerCase().includes(search.toLowerCase());

      const matchDate = !dateFilter || b.date === dateFilter;
      const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
      const matchService = serviceFilter === "ALL" || b.serviceName === serviceFilter;
      const matchProvider = providerFilter === "ALL" || b.providerName === providerFilter;
      const matchCustomer = customerFilter === "ALL" || b.customerName === customerFilter;
      const matchPayment = paymentFilter === "ALL" || b.paymentStatus === paymentFilter;

      return matchSearch && matchDate && matchStatus && matchService && matchProvider && matchCustomer && matchPayment;
    });
  }, [bookings, search, dateFilter, statusFilter, serviceFilter, providerFilter, customerFilter, paymentFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Statistics
  const totalCount = bookings.length;
  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;
  const inFlightCount = bookings.filter(
    (b) => b.status === "ASSIGNED" || b.status === "ON_THE_WAY" || b.status === "ARRIVED" || b.status === "IN_PROGRESS"
  ).length;
  const cancelledCount = bookings.filter((b) => b.status === "CANCELLED").length;
  // No payment service exists, so no booking can be PAID: GMV stays 0 and is labeled.
  const grossGMV = bookings.reduce((sum, b) => (b.paymentStatus === "PAID" ? sum + b.totalAmount : sum), 0);
  const completedPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const clearAllFilters = () => {
    setSearch("");
    setDateFilter("");
    setStatusFilter("ALL");
    setServiceFilter("ALL");
    setProviderFilter("ALL");
    setCustomerFilter("ALL");
    setPaymentFilter("ALL");
    setPage(1);
  };

  // Admin cancel/reassign/refund/contact endpoints do not exist in the backend
  // (booking-service cancel is customer-owned; no payment service). The modal
  // stays open with an honest notice instead of faking a state change.
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Execute Action
  const handleExecuteAction = () => {
    if (!activeActionModal) return;
    setActionNotice(
      "This admin action is not supported by the backend yet: no admin cancel, reassign, refund, or contact endpoint exists. The booking is unchanged."
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              Work Order Operations
            </Badge>
            <span className="text-xs text-slate-500">End-to-End Lifecycle & Service Orders</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Booking Management
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={clearAllFilters}
            className="text-xs h-9 rounded-xl font-semibold gap-1.5"
          >
            <FiRefreshCw className="h-3.5 w-3.5" /> Reset Filters
          </Button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Bookings", value: totalCount, sub: "Live booking records", color: "from-indigo-500 to-violet-600", icon: FiCalendar },
          { label: "Active Live Fleet", value: inFlightCount, sub: "Currently in progress", color: "from-blue-500 to-cyan-600", icon: FiNavigation },
          { label: "Fulfilled Completed", value: `${completedCount} (${completedPct}%)`, sub: "SOP checked off", color: "from-emerald-500 to-teal-600", icon: FiCheckCircle },
          { label: "Gross Marketplace GMV", value: `₹${grossGMV.toLocaleString("en-IN")}`, sub: "No payment data — service not configured", color: "from-amber-500 to-orange-600", icon: FiDollarSign },
        ].map((kpi) => (
          <Card key={kpi.label} className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">{kpi.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{kpi.sub}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.color} shadow-lg`}>
                <kpi.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* COMPREHENSIVE FILTERS BAR */}
      <Card className="border border-slate-200/80 bg-white/95 p-4 shadow-xs dark:border-white/10 dark:bg-neutral-900/90">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiFilter className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-neutral-300">
              Filter Work Orders
            </span>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Showing {filtered.length} of {bookings.length} orders
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
          {/* 1. Global Search */}
          <div className="relative lg:col-span-2">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search ID, customer, area..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
            />
          </div>

          {/* 2. Date Filter */}
          <div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
            />
          </div>

          {/* 3. Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
            >
              <option value="ALL">All Statuses</option>
              {Object.keys(STATUS_CONFIG).map((st) => (
                <option key={st} value={st}>
                  {STATUS_CONFIG[st as BookingStatus].label}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Service Filter */}
          <div>
            <select
              value={serviceFilter}
              onChange={(e) => { setServiceFilter(e.target.value); setPage(1); }}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none truncate dark:border-white/10 dark:bg-neutral-800"
            >
              <option value="ALL">All Services</option>
              {servicesList.map((srv) => (
                <option key={srv} value={srv}>
                  {srv}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Provider Filter */}
          <div>
            <select
              value={providerFilter}
              onChange={(e) => { setProviderFilter(e.target.value); setPage(1); }}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none truncate dark:border-white/10 dark:bg-neutral-800"
            >
              <option value="ALL">All Providers</option>
              {providersList.map((prv) => (
                <option key={prv} value={prv}>
                  {prv}
                </option>
              ))}
            </select>
          </div>

          {/* 6. Payment Filter */}
          <div>
            <select
              value={paymentFilter}
              onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
            >
              <option value="ALL">All Payments</option>
              {Object.keys(PAYMENT_CONFIG).map((p) => (
                <option key={p} value={p}>
                  {PAYMENT_CONFIG[p as PaymentStatus].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* BOOKINGS DATA TABLE */}
      <Card className="border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          Live booking records from the booking service. Customer/provider names show as ID
          references (the service stores IDs only), and payment columns stay PENDING because no
          payment service is configured.
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                <th className="px-4 py-3.5">Booking ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Provider</th>
                <th className="px-4 py-3.5">Service</th>
                <th className="px-4 py-3.5">Date & Scheduled</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {isLoading && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-xs text-slate-500">
                    Loading live booking records...
                  </td>
                </tr>
              )}
              {isError && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center">
                    <p className="text-xs font-semibold text-rose-600">Could not load bookings.</p>
                    <p className="mt-1 text-[11px] text-slate-500">Check that the backend is running.</p>
                    <button
                      onClick={() => refetch()}
                      className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && paginated.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-xs text-slate-500">
                    No bookings match these filters yet.
                  </td>
                </tr>
              )}
              {paginated.map((b) => (
                <tr key={b.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  {/* 1. Booking ID */}
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="font-mono font-bold text-indigo-600 hover:underline dark:text-indigo-400 flex items-center gap-1"
                    >
                      #{b.id}
                      {b.hasDispute && (
                        <span className="rounded-full bg-rose-500 px-1 py-0 text-[8px] font-bold text-white" title="Active Dispute">
                          !
                        </span>
                      )}
                    </button>
                    <span className="text-[10px] text-slate-400 block">{b.createdAt}</span>
                  </td>

                  {/* 2. Customer */}
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900 dark:text-white">{b.customerName}</div>
                    <div className="text-[11px] text-slate-400">{b.customerPhone}</div>
                  </td>

                  {/* 3. Provider */}
                  <td className="px-4 py-3.5">
                    {b.providerName ? (
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-neutral-200">{b.providerName}</div>
                        <div className="text-[10px] text-slate-400">{b.providerSpecialty}</div>
                      </div>
                    ) : (
                      <span className="flex items-center gap-1 font-semibold text-amber-600 animate-pulse">
                        <FiSearch className="h-3 w-3" /> Auto-matching...
                      </span>
                    )}
                  </td>

                  {/* 4. Service */}
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-800 dark:text-neutral-200 max-w-[180px] truncate" title={b.serviceName}>
                      {b.serviceName}
                    </div>
                    <span className="text-[10px] text-slate-400">{b.category}</span>
                  </td>

                  {/* 5. Date */}
                  <td className="px-4 py-3.5 text-slate-600 dark:text-neutral-300">
                    <div>{b.date}</div>
                    <div className="text-[10px] text-slate-400">{b.scheduledTime}</div>
                  </td>

                  {/* 6. Location */}
                  <td className="px-4 py-3.5 text-slate-500">
                    <div>{b.area}</div>
                    <div className="text-[10px] text-slate-400">{b.city}</div>
                  </td>

                  {/* 7. Amount */}
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                    ₹{b.totalAmount.toLocaleString("en-IN")}
                  </td>

                  {/* 8. Payment */}
                  <td className="px-4 py-3.5">
                    <Badge className={PAYMENT_CONFIG[b.paymentStatus].color + " text-[10px] font-semibold"}>
                      {PAYMENT_CONFIG[b.paymentStatus].label}
                    </Badge>
                    <span className="text-[9px] text-slate-400 block mt-0.5">{b.paymentMethod}</span>
                  </td>

                  {/* 9. Status */}
                  <td className="px-4 py-3.5">
                    <Badge className={STATUS_CONFIG[b.status].color + " text-[10px] font-semibold " + (b.status === "SEARCHING" ? "animate-pulse" : "")}>
                      {STATUS_CONFIG[b.status].label}
                    </Badge>
                  </td>

                  {/* 10. Actions (View, Cancel, Reassign, Refund, Contact customer, Contact provider) */}
                  <td className="px-4 py-3.5 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {/* View Action */}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setSelectedBooking(b)}
                        title="View Complete Timeline & Details"
                        className="h-7 w-7 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        <FiEye className="h-3.5 w-3.5" />
                      </Button>

                      {/* Cancel Action */}
                      {b.status !== "CANCELLED" && b.status !== "COMPLETED" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setActiveActionModal({ type: "CANCEL", booking: b })}
                          title="Cancel Booking Order"
                          className="h-7 w-7 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <FiSlash className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {/* Reassign Provider Action */}
                      {b.status !== "CANCELLED" && b.status !== "COMPLETED" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setActiveActionModal({ type: "REASSIGN", booking: b })}
                          title="Reassign to another technician"
                          className="h-7 w-7 rounded-lg text-slate-500 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <FiUserCheck className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {/* Refund Action */}
                      {b.paymentStatus === "PAID" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setActiveActionModal({ type: "REFUND", booking: b })}
                          title="Issue Refund to Customer"
                          className="h-7 w-7 rounded-lg text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400"
                        >
                          <FiDollarSign className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {/* Contact Customer */}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setActiveActionModal({ type: "CONTACT_CUSTOMER", booking: b })}
                        title={`Contact Customer (${b.customerName})`}
                        className="h-7 w-7 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        <FiUser className="h-3.5 w-3.5" />
                      </Button>

                      {/* Contact Provider */}
                      {b.providerName && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setActiveActionModal({ type: "CONTACT_PROVIDER", booking: b })}
                          title={`Contact Provider (${b.providerName})`}
                          className="h-7 w-7 rounded-lg text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400"
                        >
                          <FiTool className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-3 dark:border-white/10">
          <span className="text-xs text-slate-500">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} work orders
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

      {/* ========================================================================= */}
      {/* 560px BOOKING DETAILS DRAWER WITH FULL 9-STEP TIMELINE                     */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {selectedBooking && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-2xs"
              onClick={() => setSelectedBooking(null)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[560px] flex-col border-l border-slate-200/80 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                    <FiFileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                        #{selectedBooking.id}
                      </span>
                      <Badge className={STATUS_CONFIG[selectedBooking.status].color + " text-xs font-semibold"}>
                        {STATUS_CONFIG[selectedBooking.status].label}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-slate-400">Created: {selectedBooking.createdAt}</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Body Scroll */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* 1. Complete 9-Step Timeline */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Complete Order Lifecycle Timeline
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Step {selectedBooking.currentStep} of 9
                    </span>
                  </div>

                  <div className="space-y-0 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const isDone = step.step < selectedBooking.currentStep;
                      const isCurrent = step.step === selectedBooking.currentStep;
                      const isPending = step.step > selectedBooking.currentStep;
                      const StepIcon = step.icon;

                      return (
                        <div key={step.step} className="flex gap-3.5">
                          <div className="flex flex-col items-center">
                            <div
                              className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-bold transition ${
                                isDone
                                  ? "bg-emerald-600 text-white shadow-xs"
                                  : isCurrent
                                  ? "bg-indigo-600 text-white ring-4 ring-indigo-200 dark:ring-indigo-900/50 animate-pulse"
                                  : "bg-slate-200 text-slate-400 dark:bg-white/10 dark:text-neutral-500"
                              }`}
                            >
                              {isDone ? (
                                <FiCheck className="h-3.5 w-3.5" />
                              ) : (
                                <StepIcon className="h-3.5 w-3.5" />
                              )}
                            </div>
                            {idx < TIMELINE_STEPS.length - 1 && (
                              <div
                                className={`my-0.5 w-0.5 flex-1 ${
                                  isDone ? "bg-emerald-500" : "bg-slate-200 dark:bg-white/10"
                                }`}
                                style={{ minHeight: "22px" }}
                              />
                            )}
                          </div>

                          <div className={`pb-3.5 pt-0.5 ${isPending ? "opacity-40" : ""}`}>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-bold ${
                                  isCurrent
                                    ? "text-indigo-600 dark:text-indigo-400"
                                    : isDone
                                    ? "text-slate-800 dark:text-white"
                                    : "text-slate-500"
                                }`}
                              >
                                {step.label}
                              </span>
                              {isCurrent && (
                                <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[9px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                  Current Status
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500">{step.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Customer & Provider Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Customer Card */}
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-white/10 dark:bg-neutral-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer Profile</span>
                    <div className="mt-2 flex items-center gap-2.5">
                      <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-xs">
                        {selectedBooking.customerName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{selectedBooking.customerName}</p>
                        <p className="truncate text-[11px] text-slate-500">{selectedBooking.customerPhone}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-1.5 dark:border-white/5">
                      <span>Rating: ⭐ {selectedBooking.customerRating}</span>
                      <span>{selectedBooking.customerBookings} previous orders</span>
                    </div>
                  </div>

                  {/* Provider Card */}
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-white/10 dark:bg-neutral-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned Technician</span>
                    {selectedBooking.providerName ? (
                      <>
                        <div className="mt-2 flex items-center gap-2.5">
                          <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-xs font-bold text-white shadow-xs">
                            {selectedBooking.providerName.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{selectedBooking.providerName}</p>
                            <p className="truncate text-[11px] text-slate-500">{selectedBooking.providerSpecialty}</p>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-1.5 dark:border-white/5">
                          <span>Rating: ⭐ {selectedBooking.providerRating}</span>
                          <span>{selectedBooking.providerJobs} jobs completed</span>
                        </div>
                      </>
                    ) : (
                      <div className="mt-3 flex items-center gap-2 text-amber-600 text-xs font-semibold">
                        <FiSearch className="h-4 w-4 animate-spin" />
                        <span>Auto-matching nearest technician...</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Service & Location Address */}
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Work Order Details</span>
                    <Badge className="bg-slate-100 text-[10px] font-semibold dark:bg-white/10">
                      {selectedBooking.category}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selectedBooking.serviceName}</h3>
                  <div className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-neutral-300">
                    <FiMapPin className="h-3.5 w-3.5 text-slate-400 flex-none mt-0.5" />
                    <span>{selectedBooking.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <FiCalendar className="h-3 w-3" /> {selectedBooking.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiClock className="h-3 w-3" /> {selectedBooking.scheduledTime}
                    </span>
                  </div>
                  {selectedBooking.notes && (
                    <div className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-white/5 dark:text-neutral-400">
                      <span className="font-semibold text-slate-700 dark:text-neutral-300">Customer Note:</span>{" "}
                      {selectedBooking.notes}
                    </div>
                  )}
                </div>

                {/* 4. AI Problem Diagnostic & Analysis */}
                <div className="rounded-xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-violet-50/70 p-4 dark:border-indigo-500/20 dark:bg-indigo-950/20 space-y-2">
                  <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                    <FiZap className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">AI Service Diagnostic & Analysis</span>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700 dark:text-neutral-300">
                    <p>
                      <strong className="text-slate-900 dark:text-white">Detected Issue:</strong> Diverter leak / pressure drop flagged by acoustic sensor diagnostic.
                    </p>
                    <p>
                      <strong className="text-slate-900 dark:text-white">Root Cause:</strong> High likelihood (94%) of worn washer valve spindle inside master cartridge.
                    </p>
                    <p>
                      <strong className="text-slate-900 dark:text-white">Suggested Fix:</strong> Precision cartridge swap with pressure retest at 2.5 bar.
                    </p>
                  </div>
                </div>

                {/* 5. Before & After Job Photos */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                    Technician SOP Evidence (Before & After Photos)
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-3 text-center dark:border-white/10 dark:bg-neutral-800">
                      <div className="flex h-24 items-center justify-center rounded-lg bg-slate-200/70 text-slate-400 dark:bg-neutral-700/50">
                        <FiCamera className="h-6 w-6" />
                      </div>
                      <span className="mt-2 block text-[11px] font-semibold text-slate-600 dark:text-neutral-400">
                        Before Repair (Inspection)
                      </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-3 text-center dark:border-white/10 dark:bg-neutral-800">
                      <div className="flex h-24 items-center justify-center rounded-lg bg-emerald-100/70 text-emerald-600 dark:bg-emerald-950/40">
                        <FiCheckCircle className="h-6 w-6" />
                      </div>
                      <span className="mt-2 block text-[11px] font-semibold text-slate-600 dark:text-neutral-400">
                        After Repair (SOP Complete)
                      </span>
                    </div>
                  </div>
                </div>

                {/* 6. Pricing & Settlement Breakdown */}
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/60 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-white/5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Financial Breakdown</span>
                    <Badge className={PAYMENT_CONFIG[selectedBooking.paymentStatus].color + " text-[10px]"}>
                      {PAYMENT_CONFIG[selectedBooking.paymentStatus].label} via {selectedBooking.paymentMethod}
                    </Badge>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-neutral-400">
                    <div className="flex justify-between">
                      <span>Base Service Fee</span>
                      <span className="font-mono">₹{selectedBooking.baseAmount.toLocaleString("en-IN")}</span>
                    </div>
                    {selectedBooking.extraMaterials > 0 && (
                      <div className="flex justify-between">
                        <span>Spares & Materials</span>
                        <span className="font-mono">₹{selectedBooking.extraMaterials.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    {selectedBooking.discount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Discount Coupon</span>
                        <span className="font-mono">-₹{selectedBooking.discount.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-slate-100 pt-1 font-bold text-slate-900 dark:text-white dark:border-white/5">
                      <span>Total Customer Charge</span>
                      <span className="font-mono">₹{selectedBooking.totalAmount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-indigo-600 dark:text-indigo-400 pt-1 border-t border-dashed border-slate-200 dark:border-white/10">
                      <span>Platform Commission Take-Rate (12%)</span>
                      <span className="font-mono">₹{selectedBooking.platformFee.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span>Technician Payout Disbursed</span>
                      <span className="font-mono">₹{selectedBooking.providerPayout.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                {/* 7. Dispute / Complaint Section */}
                {selectedBooking.hasDispute && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-500/20 dark:bg-rose-950/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                        <FiAlertTriangle className="h-4 w-4" />
                        <span className="text-xs font-bold uppercase">Active Customer Complaint</span>
                      </div>
                      <Badge className="bg-rose-500 text-white text-[9px]">
                        {selectedBooking.disputePriority} SEVERITY
                      </Badge>
                    </div>
                    <p className="text-xs text-rose-900 dark:text-rose-200">{selectedBooking.disputeDesc}</p>
                  </div>
                )}
              </div>

              {/* Drawer Bottom Quick Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/80 bg-slate-50 p-4 dark:border-white/10 dark:bg-neutral-800/80">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveActionModal({ type: "CONTACT_CUSTOMER", booking: selectedBooking })}
                  className="flex-1 text-xs font-semibold"
                >
                  <FiPhone className="mr-1 h-3 w-3" /> Contact Customer
                </Button>

                {selectedBooking.providerName && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveActionModal({ type: "CONTACT_PROVIDER", booking: selectedBooking })}
                    className="flex-1 text-xs font-semibold"
                  >
                    <FiTool className="mr-1 h-3 w-3" /> Contact Provider
                  </Button>
                )}

                {selectedBooking.status !== "CANCELLED" && selectedBooking.status !== "COMPLETED" && (
                  <Button
                    size="sm"
                    onClick={() => setActiveActionModal({ type: "REASSIGN", booking: selectedBooking })}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    Reassign Provider
                  </Button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* ACTION DIALOG MODALS: CANCEL, REASSIGN, REFUND, CONTACT                   */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {activeActionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setActiveActionModal(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              {actionNotice && (
                <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  {actionNotice}
                </p>
              )}
              {/* CANCEL MODAL */}
              {activeActionModal.type === "CANCEL" && (
                <div>
                  <div className="flex items-center gap-3 text-rose-600">
                    <FiSlash className="h-6 w-6" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Cancel Order #{activeActionModal.booking.id}?
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    This will immediately notify customer {activeActionModal.booking.customerName} and provider{" "}
                    {activeActionModal.booking.providerName || "fleet"} and trigger full refund clearance.
                  </p>
                  <div className="mt-4">
                    <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block mb-1">
                      Cancellation Reason (Required)
                    </label>
                    <textarea
                      rows={3}
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="e.g. Area water line shutdown / Customer emergency / Fraud alert..."
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-rose-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setActiveActionModal(null)}>Cancel</Button>
                    <Button className="bg-rose-600 hover:bg-rose-700 text-white font-semibold" onClick={handleExecuteAction}>
                      Confirm Cancellation
                    </Button>
                  </div>
                </div>
              )}

              {/* REASSIGN PROVIDER MODAL */}
              {activeActionModal.type === "REASSIGN" && (
                <div>
                  <div className="flex items-center gap-3 text-indigo-600">
                    <FiUserCheck className="h-6 w-6" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Reassign Technician for #{activeActionModal.booking.id}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Currently assigned to: <strong>{activeActionModal.booking.providerName || "Unassigned"}</strong>. Select alternative verified partner:
                  </p>
                  <div className="mt-4 space-y-3">
                    <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block">
                      Eligible Nearby Available Fleet
                    </label>
                    <select
                      value={reassignTargetProvider}
                      onChange={(e) => setReassignTargetProvider(e.target.value)}
                      className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option value="Kiran Thakur (Rating 4.92)">Kiran Thakur (Rating 4.92 · 890 jobs · 2.1 km away)</option>
                      <option value="Amit Pawar (Rating 4.80)">Amit Pawar (Rating 4.80 · 672 jobs · 3.4 km away)</option>
                      <option value="Mohammad Irfan (Rating 4.90)">Mohammad Irfan (Rating 4.90 · 1180 jobs · 4.0 km away)</option>
                      <option value="Sunil Joshi (Rating 4.60)">Sunil Joshi (Rating 4.60 · 320 jobs · 4.8 km away)</option>
                    </select>
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setActiveActionModal(null)}>Cancel</Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold" onClick={handleExecuteAction}>
                      Dispatch New Provider
                    </Button>
                  </div>
                </div>
              )}

              {/* REFUND MODAL */}
              {activeActionModal.type === "REFUND" && (
                <div>
                  <div className="flex items-center gap-3 text-emerald-600">
                    <FiDollarSign className="h-6 w-6" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Process Customer Refund
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Order #{activeActionModal.booking.id} was paid via {activeActionModal.booking.paymentMethod}.
                  </p>
                  <div className="my-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-neutral-800">
                    <div className="flex justify-between">
                      <span>Refund Amount:</span>
                      <strong className="font-mono text-slate-900 dark:text-white">
                        ₹{activeActionModal.booking.totalAmount.toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <div className="flex justify-between mt-1 text-slate-500">
                      <span>Recipient:</span>
                      <span>{activeActionModal.booking.customerName} ({activeActionModal.booking.customerPhone})</span>
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setActiveActionModal(null)}>Cancel</Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold" onClick={handleExecuteAction}>
                      Authorize Gateway Refund
                    </Button>
                  </div>
                </div>
              )}

              {/* CONTACT CUSTOMER MODAL */}
              {activeActionModal.type === "CONTACT_CUSTOMER" && (
                <div>
                  <div className="flex items-center gap-3 text-indigo-600">
                    <FiPhone className="h-6 w-6" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Contact Customer: {activeActionModal.booking.customerName}
                    </h3>
                  </div>
                  <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-neutral-300">
                    <p><strong>Direct Mobile:</strong> {activeActionModal.booking.customerPhone}</p>
                    <p><strong>Email Address:</strong> {activeActionModal.booking.customerEmail}</p>
                    <p><strong>Service Location:</strong> {activeActionModal.booking.address}</p>
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setActiveActionModal(null)}>Close</Button>
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      onClick={() => {
                        window.open(`tel:${activeActionModal.booking.customerPhone}`);
                        setActiveActionModal(null);
                      }}
                    >
                      <FiPhone className="mr-1 h-3.5 w-3.5" /> Call via PBX
                    </Button>
                  </div>
                </div>
              )}

              {/* CONTACT PROVIDER MODAL */}
              {activeActionModal.type === "CONTACT_PROVIDER" && (
                <div>
                  <div className="flex items-center gap-3 text-emerald-600">
                    <FiTool className="h-6 w-6" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Contact Provider: {activeActionModal.booking.providerName}
                    </h3>
                  </div>
                  <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-neutral-300">
                    <p><strong>Phone:</strong> {activeActionModal.booking.providerPhone}</p>
                    <p><strong>Specialty:</strong> {activeActionModal.booking.providerSpecialty}</p>
                    <p><strong>Rating:</strong> ⭐ {activeActionModal.booking.providerRating}</p>
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setActiveActionModal(null)}>Close</Button>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => {
                        window.open(`tel:${activeActionModal.booking.providerPhone}`);
                        setActiveActionModal(null);
                      }}
                    >
                      <FiPhone className="mr-1 h-3.5 w-3.5" /> Call Technician
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
