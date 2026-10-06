"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiStar,
  FiShield,
  FiMapPin,
  FiClock,
  FiChevronRight,
  FiCheckCircle,
  FiMap,
  FiList,
  FiArrowUp,
  FiArrowDown,
  FiZap,
  FiBriefcase,
  FiAward,
} from "react-icons/fi";
import { PROVIDERS, type Provider } from "@/lib/providers-data";

// ─── Filter chips ─────────────────────────────────────────────────────────────
const FILTERS = [
  { id: "best",      label: "Best Match",     icon: FiAward },
  { id: "nearest",   label: "Nearest",        icon: FiMapPin },
  { id: "price_asc", label: "Lowest Price",   icon: FiArrowUp },
  { id: "top_rated", label: "Top Rated",      icon: FiStar },
  { id: "available", label: "Available Now",  icon: FiZap },
];

function sortProviders(providers: Provider[], filter: string): Provider[] {
  return [...providers].sort((a, b) => {
    if (filter === "nearest")   return a.distanceKm - b.distanceKm;
    if (filter === "price_asc") return a.priceFrom - b.priceFrom;
    if (filter === "top_rated") return b.rating - a.rating;
    if (filter === "available")
      return a.available === "Available now" ? -1 : 1;
    return 0; // best match = default order
  });
}

// ─── Individual provider card ─────────────────────────────────────────────────
function ProviderCard({
  provider,
  index,
  serviceId,
}: {
  provider: Provider;
  index: number;
  serviceId: string;
}) {
  const router = useRouter();
  const [pressed, setPressed] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      layout
      onClick={() => router.push(`/request/providers/${provider.id}?service=${serviceId}`)}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:border-[#E3C56A] hover:shadow-lg active:scale-[0.99]"
    >
      {/* ── Card top stripe ─────────────────────────────────────── */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${provider.avatarBg}`} />

      <div className="p-5">
        {/* ── Header row ──────────────────────────────────────────── */}
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${provider.avatarBg} text-xl font-bold text-white shadow`}
            >
              {provider.initials}
            </div>
            {provider.verified && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.07 + 0.3, type: "spring" }}
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-blue-500 shadow"
              >
                <FiCheckCircle size={11} className="fill-white text-white" />
              </motion.div>
            )}
          </div>

          {/* Name + badges */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-neutral-900 group-hover:text-[#96730B] transition-colors">
                {provider.name}
              </h3>
              {provider.verified && (
                <span className="flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                  <FiShield size={9} /> Verified
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-neutral-500">{provider.specialty}</p>

            {/* Rating row */}
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <FiStar
                    key={s}
                    size={11}
                    className={
                      s <= Math.floor(provider.rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-neutral-200"
                    }
                  />
                ))}
                <span className="ml-1 text-xs font-bold text-neutral-800">{provider.rating}</span>
                <span className="text-xs text-neutral-400">({provider.reviews})</span>
              </span>
            </div>
          </div>

          {/* Badge top-right */}
          <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${provider.badgeColor}`}>
            {provider.badge}
          </span>
        </div>

        {/* ── Stats row ───────────────────────────────────────────── */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[
            { icon: FiMapPin,    value: provider.distance,         label: "Distance" },
            { icon: FiBriefcase, value: `${provider.experience}y`, label: "Exp." },
            { icon: FiCheckCircle, value: `${provider.jobs}`,      label: "Jobs" },
            { icon: FiClock,     value: provider.available,        label: "Avail." },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center rounded-xl bg-neutral-50 px-2 py-2.5 text-center">
              <Icon size={13} className="mb-1 text-neutral-400" />
              <p className={`text-[11px] font-bold leading-tight ${label === "Avail." ? provider.availableColor : "text-neutral-800"}`}>
                {value}
              </p>
              <p className="text-[9px] text-neutral-400">{label}</p>
            </div>
          ))}
        </div>

        {/* ── Skills ──────────────────────────────────────────────── */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {provider.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-600"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* ── Price + CTA ─────────────────────────────────────────── */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] text-neutral-400">Starting from</p>
            <p className="text-xl font-extrabold text-[#96730B]">₹{provider.priceFrom}</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onMouseDown={() => setPressed(true)}
            onMouseUp={() => setPressed(false)}
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/request/providers/${provider.id}?service=${serviceId}`);
            }}
            className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition-all ${
              pressed
                ? "bg-[#B8860B] text-white"
                : "bg-[#E3C56A] text-neutral-900 hover:bg-[#d8b857]"
            }`}
          >
            Select <FiChevronRight size={15} />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

// ─── Main list page ───────────────────────────────────────────────────────────
function ProviderListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "";

  const [activeFilter, setActiveFilter] = useState("best");
  const sorted = sortProviders(PROVIDERS, activeFilter);

  return (
    <div className="min-h-screen bg-neutral-50">

      {/* ── Header ────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 border-b border-neutral-200 bg-white shadow-sm">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-neutral-400">Provider Discovery · List View</p>
              <h1 className="text-base font-bold text-neutral-900">
                {PROVIDERS.length} providers near you
              </h1>
            </div>

            {/* List / Map toggle */}
            <div className="flex items-center rounded-xl border border-neutral-200 bg-neutral-100 p-1">
              <button className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-sm">
                <FiList size={13} /> List
              </button>
              <button
                onClick={() => router.push(`/request/providers/map?service=${serviceId}`)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-500 hover:bg-white transition-all"
              >
                <FiMap size={13} /> Map
              </button>
            </div>
          </div>

          {/* ── Filter chips ─────────────────────────────────────── */}
          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {FILTERS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveFilter(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  activeFilter === id
                    ? "border-[#E3C56A] bg-[#E3C56A] text-neutral-900 shadow-sm"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"
                }`}
              >
                <Icon size={11} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Provider card list ─────────────────────────────────────── */}
      <div className="mx-auto max-w-3xl px-4 py-5 pb-28">
        <AnimatePresence mode="popLayout">
          <div className="space-y-4">
            {sorted.map((p, i) => (
              <ProviderCard key={p.id} provider={p} index={i} serviceId={serviceId} />
            ))}
          </div>
        </AnimatePresence>

        {/* Bottom tip */}
        <p className="mt-6 text-center text-xs text-neutral-400">
          All providers are background-verified · Prices may vary after inspection
        </p>
      </div>
    </div>
  );
}

export default function ProviderListPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
      <ProviderListContent />
    </Suspense>
  );
}
