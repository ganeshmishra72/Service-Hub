"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowLeft,
  FiShare2,
  FiPhone,
  FiMessageSquare,
  FiMapPin,
  FiCalendar,
  FiCreditCard,
  FiImage,
  FiAlertCircle,
  FiCheck,
  FiStar,
  FiShield,
  FiClock,
  FiNavigation,
  FiRefreshCw,
  FiX,
  FiChevronRight,
  FiDollarSign,
  FiTool,
  FiUser,
  FiFileText,
  FiActivity,
  FiDownload,
} from "react-icons/fi";
import { isUuid } from "@/lib/funnel-params";
import {
  useBooking,
  useBookingHistory,
  useCancelBooking,
} from "@/hooks/BookingHooks";
import { useInvoiceByBooking } from "@/hooks/PaymentHooks";
import { downloadInvoicePdfByBooking } from "@/service/PaymentService";
import { useCreateReview } from "@/hooks/ReviewHooks";
import { useProviderRating } from "@/hooks/ReviewHooks";
import { getProviderProfileById } from "@/service/ProviderService";
import { useAuthStore } from "@/store/AuthStore";
import { useQuery } from "@tanstack/react-query";
import type { BookingResponse, BookingStatusHistoryResponse } from "@/types/booking";
import axios from "axios";
import toast from "react-hot-toast";

const STATUS_CONFIG = {
  confirmed: { label: "Confirmed", color: "text-blue-600", bg: "bg-blue-100", dot: "bg-blue-500", pulse: false },
  assigned: { label: "Provider Assigned", color: "text-violet-600", bg: "bg-violet-100", dot: "bg-violet-500", pulse: false },
  en_route: { label: "En Route", color: "text-amber-600", bg: "bg-amber-100", dot: "bg-amber-500", pulse: true },
  arrived: { label: "Arrived", color: "text-orange-600", bg: "bg-orange-100", dot: "bg-orange-500", pulse: false },
  in_progress: { label: "In Progress", color: "text-blue-600", bg: "bg-blue-100", dot: "bg-blue-500", pulse: true },
  completed: { label: "Completed", color: "text-emerald-600", bg: "bg-emerald-100", dot: "bg-emerald-500", pulse: false },
  cancelled: { label: "Cancelled", color: "text-rose-600", bg: "bg-rose-100", dot: "bg-rose-500", pulse: false },
};

type BookingStatus = keyof typeof STATUS_CONFIG;

/** Backend booking statuses mapped onto the UI status banner. */
function mapStatus(status: string | undefined): BookingStatus {
  switch (status) {
    case "PROVIDER_ASSIGNED":
    case "ACCEPTED":
      return "assigned";
    case "ON_THE_WAY":
      return "en_route";
    case "ARRIVED":
      return "arrived";
    case "IN_PROGRESS":
      return "in_progress";
    case "COMPLETED":
      return "completed";
    case "CANCELLED":
    case "REJECTED":
    case "FAILED":
      return "cancelled";
    default:
      return "confirmed";
  }
}

const TIMELINE_STEPS = [
  { id: "placed", label: "Booking Placed" },
  { id: "confirmed", label: "Booking Confirmed" },
  { id: "assigned", label: "Provider Assigned" },
  { id: "en_route", label: "Provider En Route" },
  { id: "arrived", label: "Provider Arrived" },
  { id: "in_progress", label: "Service Started" },
  { id: "completed", label: "Service Completed" },
] as const;

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · ${d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
}

function backendErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message || fallback
    );
  }
  return fallback;
}





function BookingDetailsContent() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "";
  const bookingId = isUuid(rawId) ? rawId : null;

  const token = useAuthStore((state) => state.accessToken);
  const bookingQuery = useBooking(bookingId);
  const historyQuery = useBookingHistory(bookingId);
  const invoiceQuery = useInvoiceByBooking(bookingId);
  const cancelMutation = useCancelBooking();
  const reviewMutation = useCreateReview();

  const booking: BookingResponse | undefined = bookingQuery.data;
  const history: BookingStatusHistoryResponse[] = historyQuery.data ?? [];
  const status = mapStatus(booking?.status);

  const providerQuery = useQuery({
    queryKey: ["providers", booking?.providerId],
    queryFn: () => getProviderProfileById(booking?.providerId as string),
    enabled: !!token && !!booking?.providerId,
    retry: 1,
  });
  const providerRatingQuery = useProviderRating(booking?.providerId ?? null);

  const [activeTab, setActiveTab] = useState<"details" | "timeline" | "media">("details");
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewDone, setReviewDone] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const statusInfo = STATUS_CONFIG[status];

  const providerName = providerQuery.data
    ? `${providerQuery.data.firstName} ${providerQuery.data.lastName}`.trim()
    : booking?.providerId
      ? `Provider ${booking.providerId.slice(0, 8)}`
      : "Awaiting provider assignment";
  const providerRating = providerRatingQuery.data?.averageRating;
  const providerReviewCount = providerRatingQuery.data?.totalReviews;

  const price = booking?.finalPrice ?? booking?.estimatedPrice ?? null;

  const handleCancel = () => {
    if (!bookingId) return;
    setActionError(null);
    cancelMutation.mutate(
      { id: bookingId, reason: cancelReason.trim() || undefined },
      {
        onSuccess: () => {
          setShowCancel(false);
          toast.success("Booking cancelled");
          router.push("/home");
        },
        onError: (error) => setActionError(backendErrorMessage(error, "Could not cancel booking")),
      }
    );
  };

  const handleSubmitReview = () => {
    if (!bookingId || rating < 1) return;
    setActionError(null);
    reviewMutation.mutate(
      {
        bookingId,
        rating,
        ...(reviewComment.trim() ? { comment: reviewComment.trim() } : {}),
      },
      {
        onSuccess: () => {
          setReviewDone(true);
          toast.success("Review submitted");
        },
        onError: (error) => setActionError(backendErrorMessage(error, "Could not submit review")),
      }
    );
  };

  const STATUS_ORDER = ["REQUESTED", "MATCHING", "PROVIDER_ASSIGNED", "ACCEPTED", "ON_THE_WAY", "ARRIVED", "IN_PROGRESS", "COMPLETED"];
  const STEP_STATUS: Record<string, string> = {
    placed: "REQUESTED",
    confirmed: "REQUESTED",
    assigned: "ACCEPTED",
    en_route: "ON_THE_WAY",
    arrived: "ARRIVED",
    in_progress: "IN_PROGRESS",
    completed: "COMPLETED",
  };
  const timeForStatus = (backendStatus: string): string => {
    const entry = [...history].reverse().find((h) => h.newStatus === backendStatus);
    return entry ? formatDateTime(entry.createdAt) : "—";
  };

  if (!bookingId) {
    return (
      <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="font-bold text-neutral-900">Invalid booking reference</p>
        <p className="text-sm text-neutral-500">This link does not contain a valid booking ID.</p>
        <button onClick={() => router.push("/home")} className="mt-2 rounded-xl bg-[#E3C56A] px-5 py-2.5 text-sm font-bold text-white">
          Back to Home
        </button>
      </div>
    );
  }

  if (bookingQuery.isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" />
      </div>
    );
  }

  if (bookingQuery.isError || !booking) {
    return (
      <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="font-bold text-neutral-900">Could not load booking</p>
        <p className="text-sm text-neutral-500">The booking service is unreachable or this booking no longer exists.</p>
        <button onClick={() => bookingQuery.refetch()} className="mt-2 rounded-xl bg-[#E3C56A] px-5 py-2.5 text-sm font-bold text-white">
          Try again
        </button>
      </div>
    );
  }

  const currentIdx = STATUS_ORDER.indexOf(booking.status);
  const timelineSteps = TIMELINE_STEPS.map((step) => {
    const idx = STATUS_ORDER.indexOf(STEP_STATUS[step.id]);
    const done = currentIdx >= 0 && idx >= 0 && idx <= currentIdx;
    return {
      ...step,
      time: timeForStatus(STEP_STATUS[step.id]),
      desc: done ? `Reached ${formatDateTime(booking.updatedAt)}` : "Waiting",
      done,
      current: false,
    };
  });
  const lastDoneIdx = timelineSteps.map((s) => s.done).lastIndexOf(true);
  if (lastDoneIdx >= 0 && currentIdx >= 0) {
    timelineSteps[lastDoneIdx] = { ...timelineSteps[lastDoneIdx], current: true };
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-32">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-neutral-200 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-4 py-4">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 transition-colors"
          >
            <FiArrowLeft size={17} />
          </button>
          <div className="flex-1">
            <p className="text-xs text-neutral-400 uppercase tracking-wide">Booking</p>
            <h1 className="font-bold text-neutral-900">{bookingId}</h1>
          </div>
          <div className="flex gap-2">
            <button className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-50">
              <FiShare2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Status Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <div className={`rounded-2xl p-4 ${statusInfo.bg} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className={`w-3 h-3 rounded-full ${statusInfo.dot}`} />
              {statusInfo.pulse && (
                <div className={`absolute inset-0 rounded-full ${statusInfo.dot} animate-ping opacity-50`} />
              )}
            </div>
            <div>
              <p className={`font-bold text-base ${statusInfo.color}`}>{statusInfo.label}</p>
              <p className="text-xs text-neutral-500">Scheduled: {formatDateTime(booking.scheduledAt)}</p>
            </div>
          </div>
          <button
            onClick={() => router.push(`/request/booking/${bookingId}/track`)}
            className="flex items-center gap-1.5 bg-white rounded-xl px-3 py-2 text-sm font-semibold text-neutral-900 shadow-sm hover:shadow-md transition-shadow"
          >
            <FiNavigation size={14} className="text-[#B8860B]" />
            Track
          </button>
        </div>
      </motion.div>

      {/* Provider Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 p-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center text-white font-black text-xl shrink-0">
            {providerName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-neutral-900">{providerName}</h2>
            </div>
            <p className="text-sm text-neutral-500">
              {booking.providerId ? `Provider ID ${booking.providerId.slice(0, 8)}` : "No provider assigned yet"}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <FiStar className="text-amber-400 fill-amber-400" size={12} />
              <span className="text-xs font-semibold">{providerRating !== undefined ? providerRating.toFixed(1) : "—"}</span>
              <span className="text-xs text-neutral-400">· {providerReviewCount ?? 0} reviews</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-100 transition-colors">
              <FiPhone size={18} />
            </button>
            <button className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors">
              <FiMessageSquare size={18} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mx-4 mt-4"
      >
        <div className="flex bg-neutral-100 rounded-2xl p-1 gap-1">
          {[
            { id: "details", label: "Details", icon: <FiFileText size={14} /> },
            { id: "timeline", label: "Timeline", icon: <FiActivity size={14} /> },
            { id: "media", label: "Media", icon: <FiImage size={14} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* DETAILS TAB */}
        {activeTab === "details" && (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="mx-4 mt-4 space-y-4"
          >
            {/* Booking Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
              {[
                { icon: <FiTool className="text-amber-500" />, bg: "bg-amber-50", label: "Service", value: `Service ${booking.serviceId.slice(0, 8)}`, sub: `Booking ${booking.id.slice(0, 8)}` },
                { icon: <FiCalendar className="text-blue-500" />, bg: "bg-blue-50", label: "Schedule", value: formatDateTime(booking.scheduledAt), sub: `Booked ${formatDateTime(booking.createdAt)}` },
                { icon: <FiMapPin className="text-emerald-500" />, bg: "bg-emerald-50", label: "Service Address", value: `Address ${booking.addressId.slice(0, 8)}`, sub: "See your saved addresses for the full address" },
                { icon: <FiCreditCard className="text-violet-500" />, bg: "bg-violet-50", label: "Payment", value: price !== null ? `₹${price.toLocaleString("en-IN")}` : "Price on inspection", sub: booking.finalPrice !== null && booking.finalPrice !== undefined ? "Final price" : "Estimated price" },
              ].map((item, i) => (
                <div key={i} className={`flex items-center gap-4 p-4 ${i < 3 ? "border-b border-neutral-100" : ""}`}>
                  <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral-400 font-medium">{item.label}</p>
                    <p className="text-sm font-semibold text-neutral-900">{item.value}</p>
                    <p className="text-xs text-neutral-400 truncate">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Problem Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiAlertCircle className="text-rose-500" />
                <h3 className="font-bold text-neutral-900">Problem Description</h3>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed">
                {booking.problemDescription || "No problem description was provided for this booking."}
              </p>
            </div>

            {/* Price Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
              <div className="p-4 border-b border-neutral-100 flex items-center gap-2">
                <FiDollarSign className="text-[#B8860B]" />
                <h3 className="font-bold text-neutral-900">Price Breakdown</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Estimated price</span>
                  <span className="font-medium text-neutral-900">
                    {booking.estimatedPrice !== null && booking.estimatedPrice !== undefined
                      ? `₹${booking.estimatedPrice.toLocaleString("en-IN")}`
                      : "—"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Final price</span>
                  <span className="font-medium text-neutral-900">
                    {booking.finalPrice !== null && booking.finalPrice !== undefined
                      ? `₹${booking.finalPrice.toLocaleString("en-IN")}`
                      : "Set after inspection"}
                  </span>
                </div>
                <div className="border-t border-dashed border-neutral-200 pt-3 flex justify-between">
                  <span className="font-bold text-neutral-900">Total {booking.finalPrice !== null && booking.finalPrice !== undefined ? "Charged" : "Estimate"}</span>
                  <span className="font-black text-lg text-neutral-900">
                    {price !== null ? `₹${price.toLocaleString("en-IN")}` : "—"}
                  </span>
                </div>
                {invoiceQuery.data && (
                  <div className="pt-2 flex items-center justify-between border-t border-neutral-100">
                    <div>
                      <p className="text-xs font-semibold text-emerald-700">
                        Invoice {invoiceQuery.data.invoiceNumber}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {invoiceQuery.data.paymentMethod} · {invoiceQuery.data.paymentStatus}
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        if (!bookingId) return;
                        try {
                          await downloadInvoicePdfByBooking(bookingId, `${invoiceQuery.data.invoiceNumber}.pdf`);
                          toast.success("Invoice PDF downloaded!");
                        } catch {
                          toast.error("Failed to download PDF invoice.");
                        }
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                    >
                      <FiDownload size={13} />
                      Download Invoice PDF
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Rating (if completed) */}
            {status === "completed" && (
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5 text-center">
                {reviewDone ? (
                  <>
                    <h3 className="font-bold text-neutral-900 mb-2">Thanks for your feedback</h3>
                    <p className="text-sm text-neutral-500">Your review helps providers improve.</p>
                  </>
                ) : (
                  <>
                    <h3 className="font-bold text-neutral-900 mb-2">Rate Your Experience</h3>
                    <div className="flex justify-center gap-2 my-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                        >
                          <FiStar
                            size={32}
                            className={`transition-all ${star <= (hoverRating || rating) ? "fill-amber-400 text-amber-400" : "text-neutral-300"}`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Tell us how the service went (optional)"
                      rows={3}
                      maxLength={2000}
                      className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#E3C56A]"
                    />
                    {actionError && (
                      <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{actionError}</p>
                    )}
                    {rating > 0 && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={handleSubmitReview}
                        disabled={reviewMutation.isPending}
                        className="mt-3 bg-[#E3C56A] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#B8860B] transition-colors disabled:opacity-60"
                      >
                        {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                      </motion.button>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Cancel Booking */}
            {status !== "completed" && status !== "cancelled" && (
              <button
                onClick={() => setShowCancel(true)}
                className="w-full py-3 rounded-2xl border-2 border-rose-200 text-rose-600 font-semibold text-sm hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
              >
                <FiX size={16} />
                Cancel Booking
              </button>
            )}
          </motion.div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === "timeline" && (
          <motion.div
            key="timeline"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="mx-4 mt-4"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-neutral-900">Booking Timeline</h3>
                <button
                  onClick={() => historyQuery.refetch()}
                  className="text-xs text-[#B8860B] flex items-center gap-1 hover:underline"
                >
                  <FiRefreshCw size={12} />
                  Refresh
                </button>
              </div>
              {historyQuery.isError && (
                <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-700">
                  Status history is unavailable right now — showing the current status only.
                </p>
              )}
              <div className="space-y-0">
                {timelineSteps.map((step, i) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex gap-4"
                  >
                    <div className="flex flex-col items-center">
                      <motion.div
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: i * 0.08 + 0.1, type: "spring" }}
                        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shrink-0 ${
                          step.done && !step.current
                            ? "bg-emerald-500 border-emerald-500"
                            : step.current
                            ? "bg-[#E3C56A] border-[#B8860B]"
                            : "bg-white border-neutral-200"
                        }`}
                      >
                        {step.done && !step.current ? (
                          <FiCheck className="text-white" size={14} />
                        ) : step.current ? (
                          <motion.div
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="w-3 h-3 bg-white rounded-full"
                          />
                        ) : (
                          <div className="w-2.5 h-2.5 bg-neutral-200 rounded-full" />
                        )}
                      </motion.div>
                      {i < timelineSteps.length - 1 && (
                        <div className={`w-0.5 h-10 mt-1 transition-colors ${step.done ? "bg-emerald-300" : "bg-neutral-200"}`} />
                      )}
                    </div>
                    <div className="pb-6 flex-1">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-bold ${step.done ? "text-neutral-900" : "text-neutral-400"} ${step.current ? "text-[#B8860B]" : ""}`}>
                          {step.label}
                        </p>
                        <span className={`text-xs ${step.done ? "text-neutral-500" : "text-neutral-300"}`}>{step.time}</span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5">{step.desc}</p>
                      {step.current && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
                        >
                          <div className="flex items-center gap-1.5 text-xs text-amber-700">
                            <FiClock size={11} />
                            <span className="font-semibold">Live · ETA ~12 minutes</span>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* MEDIA TAB */}
        {activeTab === "media" && (
          <motion.div
            key="media"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="mx-4 mt-4 space-y-4"
          >
            {/* Uploaded by Customer */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5">
              <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
                <FiUser size={16} className="text-violet-500" />
                Your Uploaded Media
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {booking.problemImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={booking.problemImageUrl}
                    alt="Problem photo"
                    className="aspect-square w-full rounded-xl border border-neutral-200 object-cover"
                  />
                ) : (
                  <div className="col-span-3 flex flex-col items-center justify-center py-8 text-center">
                    <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-3">
                      <FiImage size={24} className="text-neutral-400" />
                    </div>
                    <p className="text-sm font-semibold text-neutral-700">No photos attached</p>
                    <p className="text-xs text-neutral-400 mt-1">No problem photo was added to this booking</p>
                  </div>
                )}
              </div>
            </div>

            {/* Technician Work Photos */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5">
              <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
                <FiTool size={16} className="text-amber-500" />
                Technician Work Photos
              </h3>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-3">
                  <FiImage size={24} className="text-neutral-400" />
                </div>
                <p className="text-sm font-semibold text-neutral-700">No photos yet</p>
                <p className="text-xs text-neutral-400 mt-1">The technician will upload work photos after the service</p>
              </div>
            </div>

            {/* AI Report: no AI backend is configured, so no report is shown */}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {showCancel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setShowCancel(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 z-50 shadow-2xl"
            >
              <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto mb-5" />
              <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertCircle className="text-rose-500" size={28} />
              </div>
              <h3 className="text-xl font-black text-neutral-900 text-center mb-2">Cancel Booking?</h3>
              <p className="text-sm text-neutral-500 text-center mb-4">
                Cancelling after provider assignment may incur a small cancellation fee of ₹49.
              </p>
              <input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason (optional)"
                maxLength={500}
                className="mb-4 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-rose-300"
              />
              {actionError && (
                <p role="alert" className="mb-4 text-center text-xs font-medium text-rose-600">{actionError}</p>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancel(false)}
                  className="flex-1 py-4 rounded-2xl border-2 border-neutral-200 font-bold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                  className="flex-1 py-4 rounded-2xl bg-rose-500 font-bold text-white hover:bg-rose-600 transition-colors disabled:opacity-60"
                >
                  {cancelMutation.isPending ? "Cancelling..." : "Yes, Cancel"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Quick Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-100 p-4 pb-8 z-20 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <div className="max-w-3xl mx-auto flex gap-3">
          <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border border-neutral-200 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">
            <FiPhone size={16} className="text-emerald-500" />
            Call Provider
          </button>
          <button
            onClick={() => router.push(`/request/booking/${bookingId}/track`)}
            className="flex-[2] flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white font-bold shadow-lg"
          >
            <FiNavigation size={18} />
            Track Live
            <FiChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BookingDetails() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" /></div>}>
      <BookingDetailsContent />
    </Suspense>
  );
}
