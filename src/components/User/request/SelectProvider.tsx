"use client";

import React, { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  FiShield,
  FiCheckCircle,
  FiClock,
  FiArrowRight,
  FiCalendar,
  FiPhone,
  FiUser,
  FiTrendingUp,
} from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { readFunnelParams, withFunnelParams } from "@/lib/funnel-params";
import { VerificationStatus } from "@/types/customer";
import { useProviderById } from "@/hooks/ProviderHooks";
import { useServices } from "@/hooks/ServiceHook";
import { ProviderProfileResponse } from "@/types/provider";


/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Handles both `[...]` and `{ data: [...] }` response shapes
const toArray = <T,>(res: unknown): T[] => {
  if (Array.isArray(res)) return res as T[];
  const data = (res as { data?: unknown })?.data;
  return Array.isArray(data) ? (data as T[]) : [];
};

const getInitials = (first: string, last: string) =>
  `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "P";

const STATUS_UI: Record<VerificationStatus, { label: string; color: string }> = {
  VERIFIED: { label: "Verified Pro", color: "text-emerald-600" },
  PENDING: { label: "Verification Pending", color: "text-amber-600" },
   
  REJECTED: { label: "Verification Rejected", color: "text-red-600" },
};

const HERO_BG = "from-[#E3C56A] to-[#B8860B]";

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

function SelectProviderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Both come from the URL — no dummy defaults
  const funnel = useMemo(() => readFunnelParams(searchParams), [searchParams]);
  const serviceId = funnel.service;
  const providerId = funnel.provider;

  const providersQuery = useProviderById(providerId);
  const servicesQuery = useServices();

  const provider: ProviderProfileResponse | null = providersQuery.data ?? null;

  // Selected service (from step 1) — gives us the name + starting price
  const service = useMemo(() => {
    const list = toArray<any>(servicesQuery.data);
    return list.find((s) => String(s.id ?? s._id) === serviceId) ?? null;
  }, [servicesQuery.data, serviceId]);
  const servicePrice = Number(service?.priceFrom ?? service?.basePrice ?? service?.price ?? 0);

  // TODO(missing method): ProviderServiceResponse only has { providerId, serviceId } —
  // there is no endpoint to (a) list a provider's services, or (b) list providers
  // by service. So we can't confirm this provider actually offers `serviceId`.
  // Add e.g. `GET /providers?serviceId=...` or `GET /providers/:id/services`.

  const handleContinue = () => {
    router.push(withFunnelParams("/request/booking/confirm", funnel));
  };

  /* ---------- loading / error / not found ---------- */

  if (providersQuery.isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" />
      </div>
    );
  }

  if (providersQuery.isError || !provider) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <FlowHeader title="Selected Provider" step={8} totalSteps={8} />
        <div className="mx-4 mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-200 bg-white py-16 text-center">
          <p className="text-sm font-medium text-neutral-900">
            {providersQuery.isError ? "Couldn’t load provider" : "Provider not found"}
          </p>
          <div className="flex gap-2">
            {providersQuery.isError && (
              <button
                onClick={() => providersQuery.refetch()}
                className="rounded-xl bg-[#E3C56A] px-5 py-2 text-sm font-semibold text-neutral-900"
              >
                Try again
              </button>
            )}
            <button
              onClick={() => router.back()}
              className="rounded-xl border border-neutral-200 px-5 py-2 text-sm font-semibold text-neutral-700"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- derived UI data ---------- */

  const fullName = `${provider.firstName} ${provider.lastName}`.trim();
  const isVerified = provider.verificationStatus === "VERIFIED";
  const status = STATUS_UI[provider.verificationStatus];
  const memberSince = new Date(provider.createdAt).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });

  // TODO(missing fields): ProviderProfileResponse has NO rating, reviews, jobs done,
  // experience, skills or distance. The old Rating / Reviews / Jobs / Experience cards
  // and the Skills section were removed. Add these fields (or a /providers/:id/stats
  // endpoint) to bring them back.
  const highlights = [
    {
      icon: <FiShield className={isVerified ? "text-emerald-500" : "text-neutral-400"} />,
      label: "Verification",
      value: isVerified ? "Verified" : provider.verificationStatus.charAt(0) + provider.verificationStatus.slice(1).toLowerCase(),
    },
    {
      icon: <FiClock className={provider.availability ? "text-emerald-500" : "text-neutral-400"} />,
      label: "Availability",
      value: provider.availability ? "Available" : "Busy",
    },
    { icon: <FiCalendar className="text-violet-500" />, label: "Member since", value: memberSince },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 pb-32">
      <FlowHeader title="Selected Provider" step={8} totalSteps={8} />

      {/* Hero Card */}
      {/* TODO(missing method): the "Best Match" badge was removed — it needs a
          matching/ranking endpoint. Re-add once the backend returns a match score. */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mx-4 mt-4">
        <div className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${HERO_BG} p-6 shadow-xl`}>
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring" }}
              className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-lg overflow-hidden"
            >
              {provider.profileImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={provider.profileImageUrl} alt={fullName} className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl font-black text-white">
                  {getInitials(provider.firstName, provider.lastName)}
                </span>
              )}
            </motion.div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white truncate">{fullName}</h2>
                {isVerified && <FiShield className="shrink-0 text-white/80 fill-white/20" size={18} />}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={`text-xs font-bold bg-white/90 px-2.5 py-0.5 rounded-full ${status.color}`}>
                  {status.label}
                </span>
                <span
                  className={`text-xs font-semibold bg-white/90 px-2.5 py-0.5 rounded-full ${
                    provider.availability ? "text-emerald-600" : "text-neutral-500"
                  }`}
                >
                  {provider.availability ? "Available now" : "Unavailable"}
                </span>
              </div>
            </div>
          </div>

          {/* TODO(missing method): distance needs the user's location + a backend
              calculation (nearby-providers endpoint). Removed until the backend provides it. */}
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mx-4 mt-4 grid grid-cols-3 gap-2"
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
            <p className="text-sm font-bold text-neutral-900">{h.value}</p>
            <p className="text-[10px] text-neutral-500 mt-0.5">{h.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* About (replaces the old Skills section — backend provides `bio`) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mx-4 mt-4 bg-white rounded-2xl p-5 shadow-sm border border-neutral-100"
      >
        <h3 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
          <FiUser className="text-[#B8860B]" /> About
        </h3>
        <p className="text-sm text-neutral-600 leading-relaxed">
          {provider.bio?.trim() || "This provider hasn’t added a bio yet."}
        </p>
        {provider.phone && (
          <p className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
            <FiPhone size={12} /> Contact is shared after booking is confirmed
          </p>
        )}
      </motion.div>

      {/* Price */}
      {/* TODO(missing method): there is no price-breakdown / estimate endpoint, and
          ProviderServiceResponse has no price. We show the selected service's starting
          price from useServices(). Add `getServiceEstimate(providerId, serviceId)`
          returning [{ label, amount, included }] to bring back the full breakdown. */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mx-4 mt-4 bg-white rounded-2xl p-5 shadow-sm border border-neutral-100"
      >
        <h3 className="font-bold text-neutral-900 mb-4 flex items-center gap-2">
          <FiTrendingUp className="text-[#B8860B]" /> Estimated Price
        </h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <FiCheckCircle className="shrink-0 text-emerald-500" size={16} />
            <span className="text-sm text-neutral-700 truncate">
              {service?.name ?? (servicesQuery.isLoading ? "Loading service…" : "Selected service")}
            </span>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-500">Starting from</p>
            <p className="text-xl font-black text-[#B8860B]">₹{servicePrice}</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-neutral-400">Final price is confirmed after inspection</p>
      </motion.div>

      {/* Trust badges (static marketing content, not backend data) */}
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
            <div className="min-w-0">
              <p className="text-xs text-neutral-500">You selected</p>
              <p className="font-bold text-neutral-900 truncate">{fullName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-neutral-500">Starting from</p>
              <p className="font-bold text-[#B8860B]">₹{servicePrice}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            disabled={!serviceId || !provider.availability}
            className="w-full relative overflow-hidden group bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            {provider.availability ? "Continue to Booking" : "Provider unavailable"}
            {provider.availability && <FiArrowRight size={20} />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export function SelectProvider() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" />
        </div>
      }
    >
      <SelectProviderContent />
    </Suspense>
  );
}