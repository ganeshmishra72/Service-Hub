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
} from "react-icons/fi";
import { PROVIDERS } from "@/lib/providers-data";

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

const BOOKING_TIMELINE = [
  { id: "placed", label: "Booking Placed", time: "10:32 AM", desc: "Your booking was received", done: true },
  { id: "confirmed", label: "Booking Confirmed", time: "10:33 AM", desc: "Service Hub confirmed your request", done: true },
  { id: "assigned", label: "Provider Assigned", time: "10:36 AM", desc: "Rajesh Kumar accepted your request", done: true },
  { id: "en_route", label: "Provider En Route", time: "10:45 AM", desc: "Rajesh is heading to your location", done: true, current: true },
  { id: "arrived", label: "Provider Arrived", time: "—", desc: "Waiting for arrival", done: false },
  { id: "in_progress", label: "Service Started", time: "—", desc: "Service will begin", done: false },
  { id: "completed", label: "Service Completed", time: "—", desc: "Rate your experience", done: false },
];

const MOCK_MEDIA = [
  { id: 1, type: "image", thumb: "🖼️", label: "AC unit front view" },
  { id: 2, type: "image", thumb: "📷", label: "Noisy compressor" },
  { id: 3, type: "image", thumb: "🎥", label: "Sound recording (0:12)" },
];

function BookingDetailsContent() {
  const router = useRouter();
  const params = useParams();
  const bookingId = (params?.id as string) || "SH4X2A9Z";
  const provider = PROVIDERS[0];

  const [status] = useState<BookingStatus>("en_route");
  const [activeTab, setActiveTab] = useState<"details" | "timeline" | "media">("details");
  const [showCancel, setShowCancel] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const statusInfo = STATUS_CONFIG[status];

  const priceBreakdown = [
    { label: "Diagnostic Charge", amount: 299 },
    { label: "Labour & Repair", amount: 399 },
    { label: "Cleaning", amount: 199 },
    { label: "Platform Fee", amount: 49 },
    { label: "GST (18%)", amount: 83 },
  ];
  const total = priceBreakdown.reduce((a, i) => a + i.amount, 0);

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
              <p className="text-xs text-neutral-500">Est. arrival in ~12 min</p>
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
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center text-white font-black text-xl shrink-0`}>
            {provider.initials}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-neutral-900">{provider.name}</h2>
              {provider.verified && <FiShield className="text-blue-500 fill-blue-100" size={14} />}
            </div>
            <p className="text-sm text-neutral-500">{provider.specialty}</p>
            <div className="flex items-center gap-1 mt-1">
              <FiStar className="text-amber-400 fill-amber-400" size={12} />
              <span className="text-xs font-semibold">{provider.rating}</span>
              <span className="text-xs text-neutral-400">· {provider.reviews} reviews</span>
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
                { icon: <FiTool className="text-amber-500" />, bg: "bg-amber-50", label: "Service", value: "AC Regular Service", sub: "Home Appliance · Category: HVAC" },
                { icon: <FiCalendar className="text-blue-500" />, bg: "bg-blue-50", label: "Schedule", value: "Today – ASAP", sub: "Booked at 10:32 AM · Est. arrival 10:57 AM" },
                { icon: <FiMapPin className="text-emerald-500" />, bg: "bg-emerald-50", label: "Service Address", value: "Flat 202, Sunrise Apartments", sub: "Baner Road, Pune – 411045" },
                { icon: <FiCreditCard className="text-violet-500" />, bg: "bg-violet-50", label: "Payment", value: `₹${total.toLocaleString("en-IN")} · UPI (Google Pay)`, sub: "Transaction ID: TXN8A2X9Z" },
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
                "My AC is not cooling properly and makes a loud noise when turned on. The issue started 3 days ago. I noticed some water leakage from the indoor unit as well."
              </p>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500 bg-neutral-50 px-3 py-2 rounded-lg inline-flex">
                <FiAlertCircle size={12} className="text-violet-500" />
                <span>AI Diagnosis: AC Compressor Failure · 87% confidence</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
              <div className="p-4 border-b border-neutral-100 flex items-center gap-2">
                <FiDollarSign className="text-[#B8860B]" />
                <h3 className="font-bold text-neutral-900">Price Breakdown</h3>
              </div>
              <div className="p-4 space-y-3">
                {priceBreakdown.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-neutral-600">{item.label}</span>
                    <span className="font-medium text-neutral-900">₹{item.amount}</span>
                  </div>
                ))}
                <div className="border-t border-dashed border-neutral-200 pt-3 flex justify-between">
                  <span className="font-bold text-neutral-900">Total Paid</span>
                  <span className="font-black text-lg text-neutral-900">₹{total}</span>
                </div>
              </div>
            </div>

            {/* Rating (if completed) */}
            {status === "completed" && (
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5 text-center">
                <h3 className="font-bold text-neutral-900 mb-2">Rate Your Experience</h3>
                <div className="flex justify-center gap-2 my-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                    >
                      <FiStar
                        size={32}
                        className={`transition-all ${star <= (hoverRating || rating) ? "fill-amber-400 text-amber-400" : "text-neutral-300"}`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-2 bg-[#E3C56A] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#B8860B] transition-colors"
                  >
                    Submit Review
                  </motion.button>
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
                <button className="text-xs text-[#B8860B] flex items-center gap-1 hover:underline">
                  <FiRefreshCw size={12} />
                  Refresh
                </button>
              </div>
              <div className="space-y-0">
                {BOOKING_TIMELINE.map((step, i) => (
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
                      {i < BOOKING_TIMELINE.length - 1 && (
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
                {MOCK_MEDIA.map((media, i) => (
                  <motion.div
                    key={media.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08 }}
                    whileTap={{ scale: 0.95 }}
                    className="aspect-square rounded-xl bg-neutral-100 border border-neutral-200 flex flex-col items-center justify-center cursor-pointer hover:border-[#E3C56A] hover:bg-[#FBF3DE] transition-all group"
                  >
                    <span className="text-3xl">{media.thumb}</span>
                    <p className="text-[10px] text-neutral-500 text-center mt-2 px-1 leading-tight">{media.label}</p>
                  </motion.div>
                ))}
                {/* Add more */}
                <motion.button
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="aspect-square rounded-xl border-2 border-dashed border-neutral-300 flex flex-col items-center justify-center hover:border-[#E3C56A] hover:bg-[#FBF3DE] transition-all"
                >
                  <span className="text-2xl text-neutral-300">+</span>
                  <span className="text-[10px] text-neutral-400 mt-1">Add More</span>
                </motion.button>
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

            {/* AI Report */}
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-violet-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-violet-100 rounded-xl flex items-center justify-center">
                  <span className="text-sm">🤖</span>
                </div>
                <h3 className="font-bold text-neutral-900">AI Analysis Report</h3>
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 bg-red-100 text-red-600 rounded-full">High Priority</span>
              </div>
              <p className="text-sm font-semibold text-neutral-900 mb-1">AC Compressor Failure</p>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Based on your description and uploaded media, the AI detected symptoms consistent with compressor failure — abnormal noise patterns and reduced cooling efficiency. 87% confidence.
              </p>
              <div className="mt-3 bg-white/70 rounded-xl p-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-violet-700 font-semibold">Confidence</span>
                  <span className="font-bold text-violet-900">87%</span>
                </div>
                <div className="h-2 bg-violet-100 rounded-full">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "87%" }}
                    transition={{ delay: 0.3, duration: 1 }}
                    className="h-2 bg-violet-500 rounded-full"
                  />
                </div>
              </div>
            </div>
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
              <p className="text-sm text-neutral-500 text-center mb-6">
                Cancelling after provider assignment may incur a small cancellation fee of ₹49.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancel(false)}
                  className="flex-1 py-4 rounded-2xl border-2 border-neutral-200 font-bold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  Keep Booking
                </button>
                <button
                  onClick={() => { setShowCancel(false); router.push("/"); }}
                  className="flex-1 py-4 rounded-2xl bg-rose-500 font-bold text-white hover:bg-rose-600 transition-colors"
                >
                  Yes, Cancel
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
