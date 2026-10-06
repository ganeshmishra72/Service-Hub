"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiMapPin,
  FiNavigation,
  FiPlus,
  FiMinus,
  FiLayers,
  FiList,
  FiStar,
  FiClock,
  FiChevronRight,
  FiShield,
  FiX,
  FiCompass,
} from "react-icons/fi";
import { PROVIDERS, type Provider } from "@/lib/providers-data";

/* ─────────────────────────────────────────────────────────────────────────────
   MAP STREETS  –  Pure CSS mock map. No live data. UI demo only.
───────────────────────────────────────────────────────────────────────────── */
function MockMapBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#e8e4da]">
      {/* ── Base grid of blocks ─────────────────────────── */}
      <div className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: `
            linear-gradient(#d4cfc5 1px, transparent 1px),
            linear-gradient(90deg, #d4cfc5 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
        }}
      />

      {/* ── Main roads (horizontal) ─────────────────────── */}
      {[15, 32, 50, 67, 83].map((top) => (
        <div
          key={top}
          className="absolute left-0 right-0 bg-white shadow-sm"
          style={{ top: `${top}%`, height: top === 50 ? "10px" : "6px" }}
        />
      ))}

      {/* ── Main roads (vertical) ───────────────────────── */}
      {[15, 30, 48, 65, 82].map((left) => (
        <div
          key={left}
          className="absolute top-0 bottom-0 bg-white shadow-sm"
          style={{ left: `${left}%`, width: left === 48 ? "10px" : "6px" }}
        />
      ))}

      {/* ── Diagonal / curved road accent ───────────────── */}
      <div
        className="absolute bg-white/80"
        style={{
          width: "6px",
          height: "220px",
          top: "15%",
          left: "15%",
          transform: "rotate(38deg)",
          transformOrigin: "top left",
        }}
      />

      {/* ── Park area ───────────────────────────────────── */}
      <div
        className="absolute rounded-2xl bg-[#b8d5a8]/70 border border-[#9cc48a]/50"
        style={{ top: "16%", left: "31%", width: "16%", height: "14%" }}
      />
      <div
        className="absolute flex items-center justify-center"
        style={{ top: "18%", left: "31%", width: "16%", height: "14%" }}
      >
        <span className="text-[10px] font-semibold text-[#4a7c3f]/70 select-none">🌳 Park</span>
      </div>

      {/* ── Water body ──────────────────────────────────── */}
      <div
        className="absolute rounded-3xl bg-[#a8cce0]/60 border border-[#7fb3cc]/40"
        style={{ top: "54%", left: "66%", width: "22%", height: "18%" }}
      />
      <div
        className="absolute flex items-center justify-center"
        style={{ top: "54%", left: "66%", width: "22%", height: "18%" }}
      >
        <span className="text-[10px] font-semibold text-[#2c6e8a]/60 select-none">💧 Lake</span>
      </div>

      {/* ── Building blocks ─────────────────────────────── */}
      {[
        { t: "17%", l: "50%", w: "12%", h: "10%" },
        { t: "17%", l: "67%", w: "10%", h: "12%" },
        { t: "34%", l: "16%", w: "12%", h: "14%" },
        { t: "34%", l: "31%", w: "15%", h: "13%" },
        { t: "34%", l: "50%", w: "13%", h: "14%" },
        { t: "53%", l: "16%", w: "11%", h: "12%" },
        { t: "53%", l: "31%", w: "14%", h: "12%" },
        { t: "70%", l: "31%", w: "15%", h: "12%" },
        { t: "70%", l: "50%", w: "13%", h: "12%" },
      ].map((b, i) => (
        <div
          key={i}
          className="absolute rounded-sm bg-[#cdc8be]/70"
          style={{ top: b.t, left: b.l, width: b.w, height: b.h }}
        />
      ))}

      {/* ── Road labels ─────────────────────────────────── */}
      {[
        { top: "48%", left: "16%", label: "MG Road" },
        { top: "64%", left: "35%", label: "FC Road" },
        { top: "29%", left: "52%", label: "Baner Rd" },
        { top: "15%", left: "50%", label: "Hinjewadi Rd" },
      ].map((r) => (
        <span
          key={r.label}
          className="absolute text-[9px] font-semibold tracking-wide text-neutral-500 select-none pointer-events-none"
          style={{ top: r.top, left: r.left, transform: "translateY(-50%)" }}
        >
          {r.label}
        </span>
      ))}

      {/* ── Demo watermark ─── */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-10 rounded-md bg-black/30 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-white/70 backdrop-blur-sm">
        Map Demo – Not Live
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PROVIDER MARKER
───────────────────────────────────────────────────────────────────────────── */
function ProviderMarker({
  provider,
  isSelected,
  onClick,
}: {
  provider: Provider;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      className="absolute z-10 -translate-x-1/2 -translate-y-full focus:outline-none"
      style={{ left: `${provider.mapX}%`, top: `${provider.mapY}%` }}
      initial={{ y: -20, opacity: 0, scale: 0.5 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 260, damping: 18, delay: provider.distanceKm * 0.15 }}
    >
      {/* Pulse ring on selected */}
      {isSelected && (
        <>
          {[1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E3C56A]/30"
              animate={{ width: [32, 56 + i * 10], height: [32, 56 + i * 10], opacity: [0.5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
            />
          ))}
        </>
      )}

      {/* Pin body */}
      <div
        className={`relative flex flex-col items-center transition-all duration-200 ${isSelected ? "drop-shadow-[0_4px_16px_rgba(227,197,106,0.6)]" : ""}`}
      >
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-all ${
            isSelected
              ? "border-white bg-[#E3C56A] text-neutral-900 scale-110"
              : "border-white bg-white text-neutral-800 shadow"
          }`}
        >
          {provider.initials}
        </div>
        {/* Price chip */}
        <div
          className={`mt-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold shadow-sm transition-all ${
            isSelected ? "bg-[#E3C56A] text-neutral-900" : "bg-white text-neutral-700"
          }`}
        >
          ₹{provider.priceFrom}
        </div>
        {/* Tail */}
        <div
          className={`h-2 w-0.5 ${isSelected ? "bg-[#E3C56A]" : "bg-white"}`}
        />
      </div>
    </motion.button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   CUSTOMER MARKER
───────────────────────────────────────────────────────────────────────────── */
function CustomerMarker() {
  return (
    <div className="absolute z-20 -translate-x-1/2 -translate-y-1/2" style={{ left: "50%", top: "50%" }}>
      {[1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/30"
          animate={{ width: [20, 20 + i * 20], height: [20, 20 + i * 20], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.55, ease: "easeOut" }}
        />
      ))}
      <div className="relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-blue-600 shadow-lg">
        <div className="h-2 w-2 rounded-full bg-white" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   DISTANCE LINE (SVG overlay from customer to selected provider)
───────────────────────────────────────────────────────────────────────────── */
function DistanceLine({ provider }: { provider: Provider | null }) {
  if (!provider) return null;
  // Customer is always at 50%, 50%
  const x1 = 50; const y1 = 50;
  const x2 = provider.mapX; const y2 = provider.mapY;
  const midX = (x1 + x2) / 2; const midY = (y1 + y2) / 2;

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 5 }}>
      <motion.line
        x1={`${x1}%`} y1={`${y1}%`}
        x2={`${x2}%`} y2={`${y2}%`}
        stroke="#E3C56A"
        strokeWidth="2"
        strokeDasharray="5 4"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      {/* distance label at midpoint */}
      <foreignObject
        x={`${midX - 5}%`} y={`${midY - 3}%`}
        width="60" height="20"
        style={{ overflow: "visible" }}
      >
        <div className="flex items-center justify-center rounded-full bg-[#E3C56A] px-2 py-0.5 text-[9px] font-bold text-neutral-900 shadow-sm whitespace-nowrap">
          {provider.distance}
        </div>
      </foreignObject>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   BOTTOM SHEET — selected provider info
───────────────────────────────────────────────────────────────────────────── */
function ProviderSheet({
  provider,
  onClose,
  onSelect,
}: {
  provider: Provider;
  onClose: () => void;
  onSelect: () => void;
}) {
  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 340, damping: 32 }}
      className="absolute bottom-0 left-0 right-0 z-30 rounded-t-3xl border-t border-neutral-200 bg-white shadow-[0_-8px_32px_rgba(0,0,0,0.15)]"
    >
      {/* drag handle */}
      <div className="flex justify-center pt-3 pb-1">
        <div className="h-1 w-10 rounded-full bg-neutral-200" />
      </div>

      <div className="px-5 pb-6 pt-3">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${provider.avatarBg} text-lg font-bold text-white shadow-md`}>
            {provider.initials}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-neutral-900">{provider.name}</h3>
              {provider.verified && (
                <span className="flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                  <FiShield size={9} /> Verified
                </span>
              )}
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${provider.badgeColor}`}>
                {provider.badge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-neutral-500">{provider.specialty}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-neutral-500">
              <span className="flex items-center gap-1">
                <FiStar size={11} className="fill-amber-400 text-amber-400" />
                <strong className="text-neutral-800">{provider.rating}</strong>
                &nbsp;({provider.reviews} reviews)
              </span>
              <span className="flex items-center gap-1">
                <FiMapPin size={11} /> {provider.distance}
              </span>
              <span className={`flex items-center gap-1 font-medium ${provider.availableColor}`}>
                <FiClock size={11} /> {provider.available}
              </span>
            </div>
          </div>

          {/* Close */}
          <button onClick={onClose} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200">
            <FiX size={15} />
          </button>
        </div>

        {/* Skills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {provider.skills.map((s) => (
            <span key={s} className="rounded-lg bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600">
              {s}
            </span>
          ))}
        </div>

        {/* Price + Select */}
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[10px] text-neutral-400">Starting from</p>
            <p className="text-xl font-bold text-[#96730B]">₹{provider.priceFrom}</p>
          </div>
          <button
            onClick={onSelect}
            className="flex items-center gap-2 rounded-xl bg-[#E3C56A] px-5 py-3 text-sm font-bold text-neutral-900 shadow-sm hover:bg-[#d8b857] active:scale-95 transition-all"
          >
            Select Provider <FiChevronRight size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAP CONTROLS
───────────────────────────────────────────────────────────────────────────── */
function MapControls({ onCenter }: { onCenter: () => void }) {
  const [zoom, setZoom] = useState(1);
  return (
    <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2">
      {/* Zoom in */}
      <button
        onClick={() => setZoom((z) => Math.min(z + 0.1, 1.5))}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-md text-neutral-700 hover:bg-neutral-50 active:scale-90 transition-all"
      >
        <FiPlus size={16} />
      </button>
      {/* Zoom out */}
      <button
        onClick={() => setZoom((z) => Math.max(z - 0.1, 0.7))}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-md text-neutral-700 hover:bg-neutral-50 active:scale-90 transition-all"
      >
        <FiMinus size={16} />
      </button>
      {/* Center */}
      <button
        onClick={onCenter}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-md text-blue-600 hover:bg-blue-50 active:scale-90 transition-all"
      >
        <FiNavigation size={15} />
      </button>
      {/* Layers */}
      <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-md text-neutral-600 hover:bg-neutral-50 active:scale-90 transition-all">
        <FiLayers size={15} />
      </button>
      {/* Compass */}
      <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-md text-neutral-600 hover:bg-neutral-50 active:scale-90 transition-all">
        <FiCompass size={15} />
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN MAP PAGE
───────────────────────────────────────────────────────────────────────────── */
function ProvidersMapContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedProvider = PROVIDERS.find((p) => p.id === selectedId) ?? null;

  const handleSelect = (provider: Provider) => {
    router.push(`/request/providers/${provider.id}?service=${serviceId}`);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#e8e4da]">

      {/* ── Top Bar ───────────────────────────────────────── */}
      <div className="relative z-30 flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 shadow-sm">
        <div>
          <p className="text-[11px] text-neutral-400">Provider Discovery · Map View</p>
          <h1 className="text-base font-bold text-neutral-900">
            {PROVIDERS.length} providers near Pune
          </h1>
        </div>

        {/* List / Map toggle */}
        <div className="flex items-center rounded-xl border border-neutral-200 bg-neutral-100 p-1">
          <button
            onClick={() => router.push(`/request/providers/list?service=${serviceId}`)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-500 hover:bg-white transition-all"
          >
            <FiList size={13} /> List
          </button>
          <button className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-sm">
            <FiMapPin size={13} /> Map
          </button>
        </div>
      </div>

      {/* ── Map Container ─────────────────────────────────── */}
      <div className="relative flex-1 overflow-hidden">
        <MockMapBackground />
        <DistanceLine provider={selectedProvider} />
        <CustomerMarker />
        {PROVIDERS.map((p) => (
          <ProviderMarker
            key={p.id}
            provider={p}
            isSelected={selectedId === p.id}
            onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
          />
        ))}
        <MapControls onCenter={() => setSelectedId(null)} />

        {/* ── Provider legend chips across bottom ─────── */}
        {!selectedProvider && (
          <div className="absolute bottom-4 left-0 right-0 z-20 flex gap-2 overflow-x-auto px-3 pb-1">
            {PROVIDERS.map((p) => (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: p.distanceKm * 0.1 }}
                onClick={() => setSelectedId(p.id)}
                className="flex shrink-0 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 py-2 shadow-md hover:border-[#E3C56A] transition-all"
              >
                <div className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br ${p.avatarBg} text-[10px] font-bold text-white`}>
                  {p.initials}
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-semibold text-neutral-900 leading-tight">{p.name.split(" ")[0]}</p>
                  <p className="text-[10px] text-neutral-400">{p.distance} · ₹{p.priceFrom}</p>
                </div>
              </motion.button>
            ))}
          </div>
        )}

        {/* ── Selected provider bottom sheet ──────────── */}
        <AnimatePresence>
          {selectedProvider && (
            <ProviderSheet
              provider={selectedProvider}
              onClose={() => setSelectedId(null)}
              onSelect={() => handleSelect(selectedProvider)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ProvidersMapPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#e8e4da]"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E3C56A]/30 border-t-[#E3C56A]" /></div>}>
      <ProvidersMapContent />
    </Suspense>
  );
}
