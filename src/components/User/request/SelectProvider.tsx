"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  FiStar,
  FiShield,
  FiMapPin,
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiTool,
  FiMessageSquare,
  FiArrowRight,
  FiTrendingUp,
  FiAward,
} from "react-icons/fi";
import { PROVIDERS } from "@/lib/providers-data";
import { FlowHeader } from "./FlowHeader";

function SelectProviderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "ac-service";
  const providerId = searchParams.get("provider") || "p1";
  const provider = PROVIDERS.find((p) => p.id === providerId) || PROVIDERS[0];

  const handleContinue = () => {
    router.push(`/request/booking/confirm?provider=${providerId}&service=${serviceId}`);
  };

  const highlights = [
    { icon: <FiStar className="text-amber-500" />, label: "Rating", value: `${provider.rating} ★` },
    { icon: <FiMessageSquare className="text-blue-500" />, label: "Reviews", value: `${provider.reviews}` },
    { icon: <FiBriefcase className="text-violet-500" />, label: "Jobs Done", value: `${provider.jobs}+` },
    { icon: <FiClock className="text-emerald-500" />, label: "Experience", value: `${provider.experience} yrs` },
  ];

  const serviceBreakdown = [
    { label: "Diagnostic Charge", amount: 299, included: true },
    { label: "AC Gas Refill (if needed)", amount: 1499, included: false },
    { label: "Labour & Repair", amount: 399, included: true },
    { label: "Cleaning", amount: 199, included: true },
  ];

  const includedTotal = serviceBreakdown.filter(s => s.included).reduce((acc, s) => acc + s.amount, 0);

  return (
    <div className="min-h-screen bg-neutral-50 pb-32">
      <FlowHeader title="Selected Provider" step={8} totalSteps={8} />

      {/* Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <div className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${provider.avatarBg} p-6 shadow-xl`}>
          {/* Best Match badge */}
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md"
          >
            <FiAward className="text-[#B8860B]" size={14} />
            <span className="text-[11px] font-bold text-[#B8860B] uppercase tracking-wide">Best Match</span>
          </motion.div>

          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring" }}
              className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-lg"
            >
              <span className="text-3xl font-black text-white">{provider.initials}</span>
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white">{provider.name}</h2>
                {provider.verified && <FiShield className="text-white/80 fill-white/20" size={18} />}
              </div>
              <p className="text-white/80 text-sm mt-0.5">{provider.specialty}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30`}>
                  {provider.badge}
                </span>
                <span className={`text-xs font-semibold ${provider.availableColor.replace("text-", "text-")} bg-white/90 px-2.5 py-0.5 rounded-full`}>
                  {provider.available}
                </span>
              </div>
            </div>
          </div>

          {/* Distance pill */}
          <div className="mt-4 flex items-center gap-1.5 text-white/80 text-sm">
            <FiMapPin size={13} />
            <span>{provider.distance} away from you</span>
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mx-4 mt-4 grid grid-cols-4 gap-2"
      >
        {highlights.map((h, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.07 }}
            className="bg-white rounded-2xl p-3 text-center shadow-sm border border-neutral-100"
          >
            <div className="flex justify-center mb-1">{h.icon}</div>
            <p className="text-base font-bold text-neutral-900">{h.value}</p>
            <p className="text-[10px] text-neutral-500 mt-0.5">{h.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Skills */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mx-4 mt-4 bg-white rounded-2xl p-5 shadow-sm border border-neutral-100"
      >
        <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
          <FiTool className="text-[#B8860B]" /> Skills & Expertise
        </h3>
        <div className="flex flex-wrap gap-2">
          {provider.skills.map((skill, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.06 }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FBF3DE] text-[#96730B] text-xs font-semibold rounded-lg border border-[#E3C56A]/40"
            >
              <FiCheckCircle size={11} />
              {skill}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* Price Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mx-4 mt-4 bg-white rounded-2xl p-5 shadow-sm border border-neutral-100"
      >
        <h3 className="font-bold text-neutral-900 mb-4 flex items-center gap-2">
          <FiTrendingUp className="text-[#B8860B]" /> Estimated Price Breakdown
        </h3>
        <div className="space-y-3">
          {serviceBreakdown.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.07 }}
              className={`flex items-center justify-between py-2.5 ${i < serviceBreakdown.length - 1 ? "border-b border-neutral-100" : ""}`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-2 h-2 rounded-full ${item.included ? "bg-emerald-400" : "bg-neutral-300"}`} />
                <span className="text-sm text-neutral-700">{item.label}</span>
                {item.included && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-semibold">Included</span>
                )}
              </div>
              <span className={`text-sm font-semibold ${item.included ? "text-neutral-900" : "text-neutral-400"}`}>
                {item.included ? `₹${item.amount}` : `+₹${item.amount}`}
              </span>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-neutral-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-neutral-500">Estimated total</p>
            <p className="text-2xl font-black text-neutral-900">₹{includedTotal}</p>
            <p className="text-[11px] text-neutral-400">Final price after inspection</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-500 mb-1">Starting from</p>
            <p className="text-lg font-bold text-[#B8860B]">₹{provider.priceFrom}</p>
          </div>
        </div>
      </motion.div>

      {/* Trust badges */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="mx-4 mt-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100"
      >
        <div className="flex items-center gap-3">
          {[
            { icon: "🛡️", label: "Background Verified" },
            { icon: "✅", label: "Service Guarantee" },
            { icon: "📞", label: "24/7 Support" },
          ].map((badge, i) => (
            <div key={i} className="flex items-center gap-1.5 text-sm text-emerald-800 font-medium">
              <span>{badge.icon}</span>
              <span>{badge.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 pb-8 z-50 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-neutral-500">You selected</p>
              <p className="font-bold text-neutral-900">{provider.name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-500">Estimated</p>
              <p className="font-bold text-[#B8860B]">₹{includedTotal}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            className="w-full relative overflow-hidden group bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2"
          >
            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            Continue to Booking
            <FiArrowRight size={20} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export function SelectProvider() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" /></div>}>
      <SelectProviderContent />
    </Suspense>
  );
}
