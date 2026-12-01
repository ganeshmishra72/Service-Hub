"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheck,
  FiMapPin,
  FiCalendar,
  FiCreditCard,
  FiNavigation,
  FiBookOpen,
  FiShare2,
  FiDownload,
  FiStar,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { isUuid } from "@/lib/funnel-params";
import { useBooking } from "@/hooks/BookingHooks";
import { useProviderById } from "@/hooks/ProviderHooks";
import { useInvoiceByBooking } from "@/hooks/PaymentHooks";
import { downloadInvoicePdfByBooking } from "@/service/PaymentService";
import toast from "react-hot-toast";

// Confetti particle
function Particle({ delay, color }: { delay: number; color: string }) {
  const x = (Math.random() - 0.5) * 400;
  const y = -(Math.random() * 600 + 200);
  const rotate = Math.random() * 720 - 360;
  const size = Math.random() * 8 + 6;

  return (
    <motion.div
      className="absolute rounded-sm"
      style={{
        width: size,
        height: size * 0.6,
        backgroundColor: color,
        top: "50%",
        left: "50%",
      }}
      initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
      animate={{ x, y, rotate, opacity: 0 }}
      transition={{ delay, duration: 1.5 + Math.random() * 0.5, ease: "easeOut" }}
    />
  );
}

function BookingSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingParam = searchParams.get("booking") || "";
  const bookingId = isUuid(bookingParam) ? bookingParam : null;
  const amount = searchParams.get("amount") || "1029";
  const method = searchParams.get("method") || "upi";

  const bookingQuery = useBooking(bookingId);
  const booking = bookingQuery.data ?? null;
  const invoiceQuery = useInvoiceByBooking(bookingId);
  const providerQuery = useProviderById(
    booking?.providerId && isUuid(booking.providerId) ? booking.providerId : null
  );
  const assignedName = providerQuery.data
    ? `${providerQuery.data.firstName} ${providerQuery.data.lastName}`.trim()
    : null;

  const [phase, setPhase] = useState<"burst" | "expand" | "done">("burst");
  const [showContent, setShowContent] = useState(false);
  const [copied, setCopied] = useState(false);

  const confettiColors = ["#E3C56A", "#B8860B", "#4ade80", "#60a5fa", "#f472b6", "#a78bfa", "#fb923c"];
  const particles = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    color: confettiColors[i % confettiColors.length],
    delay: i * 0.015,
  }));

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("expand"), 400);
    const t2 = setTimeout(() => {
      setPhase("done");
      setShowContent(true);
    }, 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleCopyId = () => {
    if (!bookingParam) return;
    navigator.clipboard.writeText(bookingParam);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const methodLabel = { upi: "UPI", card: "Card", wallet: "Wallet", cash: "Cash on Service" }[method] || "UPI";

  const scheduledLabel = booking
    ? new Date(booking.scheduledAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : "—";
  const bookingDetails = [
    { icon: <FiUser className="text-violet-500" />, label: "Provider", value: assignedName ?? "Finding your provider…" },
    { icon: <FiCalendar className="text-blue-500" />, label: "Date & Time", value: booking ? scheduledLabel : "—" },
    { icon: <FiMapPin className="text-emerald-500" />, label: "Address", value: booking ? `Saved address ${booking.addressId.slice(0, 8)}` : "—" },
    {
      icon: <FiCreditCard className="text-amber-500" />,
      label: "Payment & Invoice",
      value: invoiceQuery.data
        ? `Paid ₹${Number(invoiceQuery.data.finalAmount).toLocaleString("en-IN")} (${methodLabel}) · ${invoiceQuery.data.invoiceNumber}`
        : `Verified Checkout (₹${parseInt(amount).toLocaleString("en-IN")} via ${methodLabel})`,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-neutral-50 relative overflow-hidden">
      {/* Confetti Burst */}
      <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
        {particles.map((p) => (
          <Particle key={p.id} delay={p.delay} color={p.color} />
        ))}
      </div>

      {/* Success Icon Animation */}
      <div className="flex flex-col items-center justify-center pt-16 pb-8 relative">
        {/* Expanding ring */}
        <AnimatePresence>
          {phase !== "done" && (
            <>
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-emerald-400"
                  initial={{ width: 80, height: 80, opacity: 0.8 }}
                  animate={{ width: 80 + i * 100, height: 80 + i * 100, opacity: 0 }}
                  transition={{ delay: 0.3 + i * 0.15, duration: 1.2, ease: "easeOut" }}
                />
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Main circle */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
          className="relative w-28 h-28 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 shadow-2xl flex items-center justify-center"
        >
          {/* Inner glow */}
          <div className="absolute inset-0 rounded-full bg-white/10" />
          <motion.div
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.5, duration: 0.8, ease: "easeInOut" }}
          >
            <motion.svg
              width="56"
              height="56"
              viewBox="0 0 56 56"
              fill="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <motion.path
                d="M12 28L23 39L44 17"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.5, duration: 0.6, ease: "easeInOut" }}
              />
            </motion.svg>
          </motion.div>
        </motion.div>

        {/* Stars burst */}
        {["⭐", "✨", "🎉", "⭐", "✨"].map((star, i) => (
          <motion.div
            key={i}
            className="absolute text-lg"
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: [0, 1.5, 1],
              opacity: [0, 1, 0.8],
              x: [0, (i - 2) * 60],
              y: [0, -50 - Math.random() * 30],
            }}
            transition={{ delay: 0.7 + i * 0.1, duration: 0.8 }}
          >
            {star}
          </motion.div>
        ))}

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-8 text-center"
        >
          <h1 className="text-3xl font-black text-neutral-900">Booking Confirmed! 🎉</h1>
          <p className="text-neutral-500 mt-2 text-base">Your technician is being assigned</p>
        </motion.div>

        {/* Booking ID Badge */}
        <motion.button
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCopyId}
          className="mt-4 flex items-center gap-2 bg-white border border-neutral-200 rounded-2xl px-5 py-3 shadow-sm hover:shadow-md transition-shadow"
        >
          <span className="text-xs text-neutral-500">Booking ID</span>
          <span className="font-black text-neutral-900 tracking-wider">{bookingParam || "—"}</span>
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.span
                key="check"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="text-emerald-500 text-xs font-bold"
              >
                Copied!
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="text-neutral-400 text-xs"
              >
                Tap to copy
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Content Cards */}
      <AnimatePresence>
        {showContent && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, staggerChildren: 0.1 }}
            className="px-4 space-y-4"
          >
            {/* Booking Details Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden"
            >
              <div className="p-5 border-b border-neutral-100 flex items-center gap-2">
                <FiStar className="text-[#B8860B]" />
                <h2 className="font-bold text-neutral-900">Booking Summary</h2>
              </div>
              <div className="p-5 space-y-4">
                {/* Provider Hero (live assignment state) */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#FBF3DE] to-white">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center text-white font-black text-lg shrink-0">
                    {(assignedName ?? "S").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-neutral-900">{assignedName ?? "Finding your provider…"}</p>
                    <p className="text-xs text-neutral-500">
                      {booking ? `Status: ${booking.status.replaceAll("_", " ")}` : "Booking details unavailable"}
                    </p>
                  </div>
                </div>

                {/* Details */}
                {bookingDetails.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.07 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-neutral-50 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-neutral-400 font-medium">{item.label}</p>
                      <p className="text-sm font-semibold text-neutral-900">{item.value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Status Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-3xl shadow-sm border border-neutral-100 p-5"
            >
              <h3 className="font-bold text-neutral-900 mb-4">What happens next?</h3>
              <div className="space-y-0">
                {[
                  { label: "Booking Confirmed", sub: "Your booking has been placed", done: true, active: false },
                  { label: "Provider Assigned", sub: "Matching you with technician", done: false, active: true },
                  { label: "Provider En Route", sub: "Heading to your location", done: false, active: false },
                  { label: "Service in Progress", sub: "Technician at your doorstep", done: false, active: false },
                  { label: "Service Completed", sub: "All done! Share your feedback", done: false, active: false },
                ].map((step, i, arr) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <motion.div
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.08, type: "spring" }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${step.done
                            ? "bg-emerald-500 border-emerald-500"
                            : step.active
                              ? "bg-[#E3C56A] border-[#B8860B] animate-pulse"
                              : "bg-neutral-100 border-neutral-200"
                          }`}
                      >
                        {step.done ? (
                          <FiCheck className="text-white" size={14} />
                        ) : step.active ? (
                          <div className="w-2.5 h-2.5 bg-white rounded-full" />
                        ) : (
                          <div className="w-2 h-2 bg-neutral-300 rounded-full" />
                        )}
                      </motion.div>
                      {i < arr.length - 1 && (
                        <div className={`w-0.5 h-8 mt-1 ${step.done ? "bg-emerald-300" : "bg-neutral-200"}`} />
                      )}
                    </div>
                    <div className="pb-6">
                      <p className={`text-sm font-semibold ${step.done ? "text-emerald-700" : step.active ? "text-[#B8860B]" : "text-neutral-400"}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-neutral-400 mt-0.5">{step.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="grid grid-cols-2 gap-3"
            >
              <motion.button
                whileTap={{ scale: bookingId ? 0.96 : 1 }}
                disabled={!bookingId}
                onClick={() => bookingId && router.push(`/request/booking/${bookingId}`)}
                className="bg-white border-2 border-neutral-200 rounded-2xl py-4 px-4 flex flex-col items-center gap-2 hover:border-[#E3C56A] hover:bg-[#FBF3DE] transition-all group disabled:opacity-50"
              >
                <FiBookOpen className="text-[#B8860B]" size={22} />
                <span className="font-semibold text-sm text-neutral-800">View Booking</span>
              </motion.button>
              <motion.button
                whileTap={{ scale: bookingId ? 0.96 : 1 }}
                disabled={!bookingId}
                onClick={() => bookingId && router.push(`/request/booking/${bookingId}/track`)}
                className="bg-gradient-to-r from-[#E3C56A] to-[#B8860B] rounded-2xl py-4 px-4 flex flex-col items-center gap-2 shadow-lg disabled:opacity-50"
              >
                <FiNavigation className="text-white" size={22} />
                <span className="font-semibold text-sm text-white">Track Provider</span>
              </motion.button>
            </motion.div>

            {/* Share / Download Row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex gap-3"
            >
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: "ServiceHub Booking Receipt",
                      text: `Booking ID: ${bookingParam}${invoiceQuery.data ? ` | Invoice: ${invoiceQuery.data.invoiceNumber}` : ""}`,
                    }).catch(() => { });
                  } else {
                    handleCopyId();
                    toast.success("Booking reference copied to clipboard!");
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white border border-neutral-200 text-neutral-600 text-sm font-medium hover:bg-neutral-50 transition-colors"
              >
                <FiShare2 size={16} />
                Share Receipt
              </button>
              <button
                onClick={async () => {
                  if (!bookingId) {
                    toast.error("Invoice PDF requires a valid booking ID.");
                    return;
                  }
                  try {
                    await downloadInvoicePdfByBooking(
                      bookingId,
                      `${invoiceQuery.data?.invoiceNumber || "servicehub-invoice"}.pdf`
                    );
                    toast.success("Invoice PDF downloaded!");
                  } catch {
                    toast.error("Invoice not generated yet. Complete payment first.");
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white border border-neutral-200 text-neutral-700 text-sm font-semibold hover:bg-neutral-50 transition-colors"
              >
                <FiDownload size={16} />
                Download Invoice PDF
              </button>
            </motion.div>

            {/* Back to Home */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              onClick={() => router.push("/")}
              className="w-full py-3 text-center text-neutral-400 text-sm hover:text-neutral-600 transition-colors"
            >
              ← Back to Home
            </motion.button>

            <div className="h-6" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BookingSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-emerald-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500" /></div>}>
      <BookingSuccessContent />
    </Suspense>
  );
}
