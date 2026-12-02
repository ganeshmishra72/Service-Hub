"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import axios from "axios";
import {
  FiUser,
  FiTool,
  FiAlertCircle,
  FiMapPin,
  FiCalendar,
  FiDollarSign,
  FiChevronDown,
  FiChevronUp,
  FiShield,
  FiStar,
  FiCheck,
  FiEdit2,
  FiArrowRight,
  FiInfo,
} from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { isUuid, readFunnelParams, withFunnelParams } from "@/lib/funnel-params";
import { useCreateBooking } from "@/hooks/BookingHooks";
import { useMyAddresses } from "@/hooks/AddressHooks";
import { useProviderById } from "@/hooks/ProviderHooks";
import { useServices } from "@/hooks/ServiceHook";
import { aiService } from "@/service/AIService";

function BookingConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = readFunnelParams(searchParams);
  const providerId = funnel.provider || "";
  const serviceId = funnel.service || "";
  const providerQuery = useProviderById(isUuid(funnel.provider) ? funnel.provider : null);
  const addressesQuery = useMyAddresses();
  const servicesQuery = useServices();
  const service = (Array.isArray(servicesQuery.data) ? servicesQuery.data : []).find(
    (s) => String(s.id) === funnel.service
  );
  const selectedAddress = (addressesQuery.data ?? []).find((a) => a.id === funnel.address) ?? null;
  const serviceName = service?.name ?? "Selected service";
  const providerName = providerQuery.data
    ? `${providerQuery.data.firstName} ${providerQuery.data.lastName}`.trim()
    : null;
  const formattedSchedule =
    funnel.scheduledAt && !Number.isNaN(Date.parse(funnel.scheduledAt))
      ? new Date(funnel.scheduledAt).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : "Schedule not selected";
  const formattedAddressLine = selectedAddress
    ? [selectedAddress.addressLine1, selectedAddress.addressLine2].filter(Boolean).join(", ")
    : "No address selected";
  const formattedAddressCity = selectedAddress
    ? [selectedAddress.city, selectedAddress.state, selectedAddress.pincode].filter(Boolean).join(", ")
    : "Choose an address to confirm";

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const createBooking = useCreateBooking();

  const handleConfirm = () => {
    setBookingError(null);
    if (!isUuid(funnel.service)) {
      setBookingError("Select a real service from the catalog before confirming. Demo service IDs cannot be booked.");
      return;
    }
    if (!isUuid(funnel.address)) {
      setBookingError("Select a saved address before confirming so the provider knows where to go.");
      return;
    }
    if (!funnel.scheduledAt || Number.isNaN(Date.parse(funnel.scheduledAt))) {
      setBookingError("Pick a date and time for the service before confirming.");
      return;
    }
    createBooking.mutate(
      {
        serviceId: funnel.service,
        addressId: funnel.address,
        scheduledAt: funnel.scheduledAt,
        ...(funnel.description ? { problemDescription: funnel.description } : {}),
      },
      {
        onSuccess: async (booking) => {
          if (funnel.aiAnalysisId) {
            try {
              await aiService.linkAnalysisToBooking(funnel.aiAnalysisId, booking.id);
            } catch (linkErr) {
              console.warn("Failed to link AI analysis to booking:", linkErr);
            }
          }
          router.push(
            `/request/booking/payment?booking=${booking.id}&provider=${providerId}&service=${serviceId}&amount=${subtotal}`
          );
        },
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data as { message?: string } | undefined)?.message ||
              "Could not create the booking. Try again."
            : "Could not create the booking. Try again.";
          setBookingError(message);
        },
      }
    );
  };

  const summaryItems = [
    {
      icon: <FiUser className="text-violet-500" />,
      bg: "bg-violet-50",
      label: "Provider",
      value: providerName ?? "Auto-match nearest verified provider",
      sub: providerQuery.data
        ? `Verification: ${providerQuery.data.verificationStatus}`
        : "Provider matching runs automatically when you confirm",
      editRoute: withFunnelParams("/request/providers/list", funnel),
    },
    {
      icon: <FiTool className="text-amber-500" />,
      bg: "bg-amber-50",
      label: "Service",
      value: serviceName,
      sub: service?.categoryName || "Catalog service",
      editRoute: withFunnelParams("/request/select-service", funnel),
    },
    {
      icon: <FiAlertCircle className="text-rose-500" />,
      bg: "bg-rose-50",
      label: "Problem",
      value: funnel.description || "General service & inspection",
      sub: funnel.aiAnalysisId ? "Linked with AI Diagnostic Analysis" : "Customer problem note",
      editRoute: withFunnelParams("/request/describe-problem", funnel),
    },
    {
      icon: <FiMapPin className="text-emerald-500" />,
      bg: "bg-emerald-50",
      label: "Address",
      value: formattedAddressLine,
      sub: formattedAddressCity,
      editRoute: withFunnelParams("/request/select-address", funnel),
    },
    {
      icon: <FiCalendar className="text-blue-500" />,
      bg: "bg-blue-50",
      label: "Date & Time",
      value: formattedSchedule,
      sub: "Scheduled service slot",
      editRoute: withFunnelParams("/request/schedule", funnel),
    },
  ];

  const baseServicePrice = Number(service?.basePrice ?? 0);
  const priceItems = [
    { label: `${serviceName} (Base Estimate)`, amount: baseServicePrice, note: "" },
  ];
  const subtotal = priceItems.reduce((a, i) => a + i.amount, 0);

  const serviceDetails = [
    "Free re-visit within 30 days if issue persists",
    "Genuine spare parts with 6-month warranty",
    "Technician background verified",
    "Pay after service option available",
    "Service covered under Service Hub Guarantee",
  ];

  return (
    <div className="min-h-screen bg-neutral-50 pb-36">
      <FlowHeader title="Booking Confirmation" step={1} totalSteps={4} />

      {/* Trust Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4 bg-gradient-to-r from-[#B8860B] to-[#E3C56A] rounded-2xl p-4 text-white shadow-lg flex items-center gap-3"
      >
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
          <FiShield size={22} />
        </div>
        <div>
          <p className="font-bold text-lg">Review Your Booking</p>
          <p className="text-white/80 text-sm">Confirm details before proceeding to payment</p>
        </div>
      </motion.div>

      {/* Provider Quick Summary (live provider, if selected) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mx-4 mt-4 bg-white rounded-2xl p-4 shadow-sm border border-neutral-100 flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center text-white font-black text-xl shrink-0">
          {(providerName ?? "?").charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-neutral-900">{providerName ?? "No provider selected"}</h3>
            {providerQuery.data?.verificationStatus === "VERIFIED" && <FiShield className="text-blue-500 fill-blue-100 shrink-0" size={14} />}
          </div>
          <p className="text-sm text-neutral-500 truncate">
            {providerQuery.data
              ? `Verification: ${providerQuery.data.verificationStatus}`
              : "Pick a provider from the live search results"}
          </p>
        </div>
        <button
          onClick={() => router.push(`/request/providers?service=${serviceId}`)}
          className="text-[#B8860B] hover:text-[#E3C56A] transition-colors"
        >
          <FiEdit2 size={16} />
        </button>
      </motion.div>

      {/* Booking Details List */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
      >
        {summaryItems.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.06 }}
            className={`flex items-center gap-4 p-4 ${i < summaryItems.length - 1 ? "border-b border-neutral-100" : ""}`}
          >
            <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-neutral-500 font-medium">{item.label}</p>
              <p className="font-semibold text-neutral-900 text-sm truncate">{item.value}</p>
              {item.sub && <p className="text-xs text-neutral-400 truncate">{item.sub}</p>}
            </div>
            <button
              onClick={() => router.push(item.editRoute)}
              className="text-neutral-300 hover:text-[#B8860B] transition-colors shrink-0"
            >
              <FiEdit2 size={15} />
            </button>
          </motion.div>
        ))}
      </motion.div>

      {/* Price Estimate */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
      >
        <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiDollarSign className="text-[#B8860B]" />
            <h3 className="font-bold text-neutral-900">Price Estimate</h3>
          </div>
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-semibold">Estimate</span>
        </div>
        <div className="p-4 space-y-3">
          {priceItems.map((item, i) => (
            <div key={i} className="flex justify-between items-center text-sm">
              <span className="text-neutral-600">{item.label}</span>
              <span className="font-medium text-neutral-900">₹{item.amount}</span>
            </div>
          ))}
          <div className="border-t border-dashed border-neutral-200 pt-3 mt-3 flex justify-between items-center">
            <span className="font-bold text-neutral-900">Total Estimate</span>
            <span className="font-black text-xl text-neutral-900">₹{subtotal}</span>
          </div>
          <div className="flex items-start gap-1.5 text-xs text-neutral-400 mt-1">
            <FiInfo size={12} className="mt-0.5 shrink-0" />
            <span>Final amount may vary after technician inspection. You only pay after service.</span>
          </div>
        </div>
      </motion.div>

      {/* Service Details Accordion */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
      >
        <button
          onClick={() => setDetailsOpen(!detailsOpen)}
          className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FiCheck className="text-emerald-500" />
            <span className="font-bold text-neutral-900">Service Details & Guarantee</span>
          </div>
          {detailsOpen ? <FiChevronUp className="text-neutral-400" /> : <FiChevronDown className="text-neutral-400" />}
        </button>
        <motion.div
          initial={false}
          animate={{ height: detailsOpen ? "auto" : 0, opacity: detailsOpen ? 1 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div className="px-4 pb-4 space-y-2.5">
            {serviceDetails.map((detail, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: detailsOpen ? 1 : 0, x: detailsOpen ? 0 : -8 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-start gap-2.5"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                  <FiCheck className="text-emerald-600" size={11} />
                </div>
                <p className="text-sm text-neutral-700">{detail}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Sticky Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 pb-8 z-50 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-neutral-500">Total Estimate</p>
              <p className="text-2xl font-black text-neutral-900">₹{subtotal}</p>
            </div>
            <p className="text-xs text-neutral-400 text-right max-w-[160px]">Pay after service completed</p>
          </div>
          {bookingError && (
            <p role="alert" className="mb-3 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
              {bookingError}
            </p>
          )}
          <motion.button
            whileHover={{ scale: createBooking.isPending ? 1 : 1.01 }}
            whileTap={{ scale: createBooking.isPending ? 1 : 0.98 }}
            onClick={handleConfirm}
            disabled={createBooking.isPending}
            className="w-full relative overflow-hidden group bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            {createBooking.isPending ? "Creating booking..." : "Confirm Booking"}
            {!createBooking.isPending && <FiArrowRight size={20} />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export function BookingConfirm() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" /></div>}>
      <BookingConfirmContent />
    </Suspense>
  );
}
