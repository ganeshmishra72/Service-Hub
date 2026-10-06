"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiMapPin,
  FiStar,
  FiShield,
  FiClock,
  FiCheckCircle,
  FiUser,
} from "react-icons/fi";

// ─── Types ────────────────────────────────────────────────────────────────────
interface StatusStep {
  id: number;
  text: string;
  detail: string;
  icon: React.ReactNode;
  duration: number; // ms after start when this step becomes active
}

interface ProviderBlip {
  id: number;
  name: string;
  rating: number;
  distance: string;
  angle: number;   // degrees around the radar
  radius: number;  // 0-1, distance from center
  delay: number;   // ms delay before appearing
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const STATUS_STEPS: StatusStep[] = [
  {
    id: 1,
    text: "Detecting your location",
    detail: "Pune, Maharashtra — GPS locked",
    icon: <FiMapPin />,
    duration: 0,
  },
  {
    id: 2,
    text: "Scanning nearby providers",
    detail: "Searching within 10 km radius…",
    icon: <FiCheckCircle />,
    duration: 1400,
  },
  {
    id: 3,
    text: "Verifying certifications",
    detail: "Checking ratings, badges & reviews",
    icon: <FiShield />,
    duration: 2900,
  },
  {
    id: 4,
    text: "Checking availability",
    detail: "Matching your preferred schedule",
    icon: <FiClock />,
    duration: 4200,
  },
  {
    id: 5,
    text: "Ranking best matches",
    detail: "Personalising results for you…",
    icon: <FiStar />,
    duration: 5500,
  },
];

const PROVIDER_BLIPS: ProviderBlip[] = [
  { id: 1, name: "Rajesh K.", rating: 4.9, distance: "1.2 km", angle: 40,  radius: 0.45, delay: 1800 },
  { id: 2, name: "Sunita M.", rating: 4.7, distance: "2.8 km", angle: 130, radius: 0.65, delay: 2600 },
  { id: 3, name: "Amit P.",   rating: 4.8, distance: "3.5 km", angle: 220, radius: 0.72, delay: 3400 },
  { id: 4, name: "Priya S.",  rating: 4.6, distance: "4.1 km", angle: 300, radius: 0.58, delay: 4100 },
  { id: 5, name: "Kiran T.",  rating: 4.9, distance: "0.9 km", angle: 80,  radius: 0.30, delay: 4800 },
];

const TOTAL_DURATION = 7000; // ms before auto-navigating

// ─── Radar graphic ────────────────────────────────────────────────────────────
function Radar({ visibleBlips }: { visibleBlips: Set<number> }) {
  const SIZE = 280; // px, SVG viewport
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const MAX_R = SIZE / 2 - 10;

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0"
      >
        {/* Rings */}
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <circle
            key={r}
            cx={CX}
            cy={CY}
            r={MAX_R * r}
            fill="none"
            stroke="rgba(227,197,106,0.15)"
            strokeWidth="1"
          />
        ))}

        {/* Cross-hairs */}
        <line x1={CX} y1={10} x2={CX} y2={SIZE - 10} stroke="rgba(227,197,106,0.10)" strokeWidth="1" />
        <line x1={10} y1={CY} x2={SIZE - 10} y2={CY} stroke="rgba(227,197,106,0.10)" strokeWidth="1" />

        {/* Spinning sweep */}
        <motion.line
          x1={CX}
          y1={CY}
          x2={CX}
          y2={CY - MAX_R}
          stroke="#E3C56A"
          strokeWidth="1.5"
          strokeOpacity="0.8"
          style={{ originX: "50%", originY: "50%", transformOrigin: `${CX}px ${CY}px` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />

        {/* Sweep gradient arc — fake glow */}
        <motion.path
          d={`M ${CX} ${CY} L ${CX} ${CY - MAX_R} A ${MAX_R} ${MAX_R} 0 0 1 ${CX + MAX_R * Math.sin((60 * Math.PI) / 180)} ${CY - MAX_R * Math.cos((60 * Math.PI) / 180)} Z`}
          fill="url(#sweepGrad)"
          opacity={0.18}
          style={{ originX: "50%", originY: "50%", transformOrigin: `${CX}px ${CY}px` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />

        <defs>
          <radialGradient id="sweepGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E3C56A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#E3C56A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Provider blips */}
        {PROVIDER_BLIPS.map((blip) => {
          const rad = (blip.angle * Math.PI) / 180;
          const x = CX + MAX_R * blip.radius * Math.sin(rad);
          const y = CY - MAX_R * blip.radius * Math.cos(rad);

          return visibleBlips.has(blip.id) ? (
            <motion.g key={blip.id} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: "backOut" }}>
              {/* Ping ring */}
              <motion.circle
                cx={x} cy={y} r={8}
                fill="none"
                stroke="#E3C56A"
                strokeWidth="1"
                animate={{ r: [8, 18], opacity: [0.8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
              />
              {/* Dot */}
              <circle cx={x} cy={y} r={4} fill="#E3C56A" />
            </motion.g>
          ) : null;
        })}
      </svg>

      {/* Center — location pin */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* Outer pulse rings */}
          {[1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="absolute rounded-full border border-[#E3C56A]/40"
              style={{ width: 28 + i * 22, height: 28 + i * 22 }}
              animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }}
            />
          ))}
          {/* Pin */}
          <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#E3C56A] shadow-[0_0_20px_rgba(227,197,106,0.6)]">
            <FiMapPin className="h-5 w-5 text-neutral-900" />
          </div>
        </div>
      </div>

      {/* Provider name tooltips floating near blips */}
      {PROVIDER_BLIPS.map((blip) => {
        const rad = (blip.angle * Math.PI) / 180;
        const bx = CX + MAX_R * blip.radius * Math.sin(rad);
        const by = CY - MAX_R * blip.radius * Math.cos(rad);
        // Push label to the outer side
        const labelOffset = 22;
        const lx = bx + labelOffset * Math.sin(rad);
        const ly = by - labelOffset * Math.cos(rad);
        return visibleBlips.has(blip.id) ? (
          <motion.div
            key={blip.id}
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-[#E3C56A]/30 bg-[#0C0C0F]/90 px-2 py-1 text-[10px] font-semibold text-[#E3C56A] shadow-lg"
            style={{ left: lx, top: ly, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.35 }}
          >
            {blip.name} · ⭐{blip.rating}
          </motion.div>
        ) : null;
      })}
    </div>
  );
}

// ─── Provider preview cards ────────────────────────────────────────────────────
function ProviderCard({ blip, index }: { blip: ProviderBlip; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.12, duration: 0.4, ease: "easeOut" }}
      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur"
    >
      {/* Avatar */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E3C56A]/20 text-[#E3C56A]">
        <FiUser size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate text-xs font-semibold text-white">{blip.name}</p>
        <p className="text-[10px] text-neutral-400">{blip.distance} away</p>
      </div>
      <div className="flex items-center gap-0.5 rounded-md bg-[#E3C56A]/10 px-1.5 py-0.5">
        <FiStar size={10} className="fill-[#E3C56A] text-[#E3C56A]" />
        <span className="text-[10px] font-bold text-[#E3C56A]">{blip.rating}</span>
      </div>
    </motion.div>
  );
}

// ─── Main content ─────────────────────────────────────────────────────────────
function FindingProvidersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "";

  const [elapsed, setElapsed] = useState(0);
  const [visibleBlips, setVisibleBlips] = useState<Set<number>>(new Set());
  const [visibleCards, setVisibleCards] = useState<ProviderBlip[]>([]);
  const [done, setDone] = useState(false);

  // tick every 100ms
  useEffect(() => {
    const start = Date.now();
    const tick = setInterval(() => {
      const ms = Date.now() - start;
      setElapsed(ms);
      if (ms >= TOTAL_DURATION) {
        clearInterval(tick);
        setDone(true);
      }
    }, 100);
    return () => clearInterval(tick);
  }, []);

  // reveal radar blips
  useEffect(() => {
    const timers = PROVIDER_BLIPS.map((b) =>
      setTimeout(() => {
        setVisibleBlips((prev) => new Set(prev).add(b.id));
        setVisibleCards((prev) =>
          prev.find((p) => p.id === b.id) ? prev : [...prev, b]
        );
      }, b.delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  // auto-navigate once done
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      router.push(`/request/providers/list?service=${serviceId}`);
    }, 400);
    return () => clearTimeout(t);
  }, [done, router, serviceId]);

  const progress = Math.min((elapsed / TOTAL_DURATION) * 100, 100);
  const activeStep = STATUS_STEPS.filter((s) => elapsed >= s.duration).at(-1);

  return (
    <div className="relative flex min-h-screen flex-col items-center overflow-hidden bg-[#07080A] px-4 pb-10 pt-14">

      {/* ── Background grid ──────────────────────────────────────── */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(227,197,106,1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(227,197,106,1) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* ── Ambient glow ─────────────────────────────────────────── */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E3C56A]/5 blur-[100px]"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Title ────────────────────────────────────────────────── */}
      <motion.div
        className="mb-8 text-center"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E3C56A]/60">
          A4 · Provider Discovery
        </p>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Finding the best providers
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          near you in Pune, Maharashtra
        </p>
      </motion.div>

      {/* ── Radar ────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mb-8"
      >
        <Radar visibleBlips={visibleBlips} />
      </motion.div>

      {/* ── Status steps ─────────────────────────────────────────── */}
      <div className="mb-7 w-full max-w-sm space-y-2">
        {STATUS_STEPS.map((step) => {
          const isActive = activeStep?.id === step.id;
          const isDone = elapsed >= step.duration + 1400;
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{
                opacity: elapsed >= step.duration ? 1 : 0.2,
                x: 0,
              }}
              transition={{ duration: 0.4 }}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
                isActive
                  ? "border border-[#E3C56A]/30 bg-[#E3C56A]/8 shadow-[0_0_20px_rgba(227,197,106,0.08)]"
                  : isDone
                  ? "bg-white/3"
                  : "bg-transparent"
              }`}
            >
              {/* Icon slot */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm transition-colors ${
                  isDone
                    ? "bg-emerald-500/20 text-emerald-400"
                    : isActive
                    ? "bg-[#E3C56A]/20 text-[#E3C56A]"
                    : "bg-white/5 text-neutral-600"
                }`}
              >
                {isDone ? <FiCheckCircle size={14} /> : step.icon}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs font-semibold ${
                    isDone
                      ? "text-emerald-400"
                      : isActive
                      ? "text-white"
                      : "text-neutral-600"
                  }`}
                >
                  {step.text}
                </p>
                <AnimatePresence>
                  {(isActive || isDone) && (
                    <motion.p
                      key="detail"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-0.5 truncate text-[10px] text-neutral-500"
                    >
                      {step.detail}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Spinner / check */}
              <div className="shrink-0">
                {isActive && (
                  <motion.div
                    className="h-4 w-4 rounded-full border-2 border-[#E3C56A]/30 border-t-[#E3C56A]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  />
                )}
                {isDone && (
                  <FiCheckCircle size={14} className="text-emerald-400" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Progress bar ─────────────────────────────────────────── */}
      <div className="mb-6 w-full max-w-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] text-neutral-500">Matching providers…</span>
          <span className="text-[11px] font-semibold text-[#E3C56A]">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B]"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>

      {/* ── Found provider cards ──────────────────────────────────── */}
      {visibleCards.length > 0 && (
        <div className="w-full max-w-sm">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[#E3C56A]/60"
          >
            {visibleCards.length} provider{visibleCards.length > 1 ? "s" : ""} found
          </motion.p>
          <div className="grid grid-cols-1 gap-2">
            {visibleCards.map((blip, i) => (
              <ProviderCard key={blip.id} blip={blip} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* ── Done overlay ─────────────────────────────────────────── */}
      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080A]"
          >
            <div className="flex flex-col items-center gap-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20"
              >
                <FiCheckCircle size={40} className="text-emerald-400" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-lg font-bold text-white"
              >
                {visibleCards.length} Providers Found!
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-sm text-neutral-400"
              >
                Preparing your matches…
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────
export function FindingProviders() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#07080A]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E3C56A]/30 border-t-[#E3C56A]" />
        </div>
      }
    >
      <FindingProvidersContent />
    </Suspense>
  );
}
