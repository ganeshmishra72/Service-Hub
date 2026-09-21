"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  FiAlertTriangle,
  FiPhoneCall,
  FiCheckCircle,
  FiChevronDown,
  FiSearch,
  FiUserCheck,
  FiMapPin,
  FiClock,
} from "react-icons/fi";
import { GiElectric } from "react-icons/gi";
import { FiTool } from "react-icons/fi";
import { MdAcUnit } from "react-icons/md";
import { FaKey } from "react-icons/fa";

// ==================================================
// DATA
// ==================================================

const AVAILABLE_NOW = [
  { label: "Electrician", icon: <GiElectric className="h-4 w-4" /> },
  { label: "Plumber", icon: <FiTool className="h-4 w-4" /> },
  { label: "AC Technician", icon: <MdAcUnit className="h-4 w-4" /> },
  { label: "Locksmith", icon: <FaKey className="h-3.5 w-3.5" /> },
];

const HOW_IT_WORKS = [
  { label: "Emergency request", description: "Tell us what's wrong in a few taps", icon: FiAlertTriangle },
  { label: "Matching service", description: "We match you to the right specialist", icon: FiSearch },
  { label: "Nearest available provider", description: "A verified pro nearby is assigned", icon: FiUserCheck },
  { label: "Live ETA", description: "Track their arrival in real time", icon: FiMapPin },
];

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: i * 0.06, ease: "easeOut" as const },
  }),
};

// ==================================================
// COMPONENT
// ==================================================

interface EmergencyServiceProps {
  embedded?: boolean;
}

export default function EmergencyService({ embedded = false }: EmergencyServiceProps) {
  const router = useRouter();

  return (
    <section className={embedded ? "w-full" : "mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-0"}>
      {/* ===== Hero CTA — deliberately distinct from ordinary booking cards ===== */}
      <motion.div
        initial="hidden"
        animate="show"
        custom={0}
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-rose-600 to-neutral-900 p-6 text-white shadow-lg sm:p-8"
      >
        {/* decorative glow */}
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-rose-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-rose-500/20 blur-3xl" />

        <div className="relative flex items-start gap-4">
          <motion.span
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-white/15 backdrop-blur"
          >
            <FiAlertTriangle className="h-7 w-7 text-white" />
          </motion.span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-100">
              Emergency Service
            </p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">Need immediate help?</h2>
            <p className="mt-1 text-sm text-rose-50/90">
              Skip the queue — get connected to a nearby verified professional right away.
            </p>
          </div>
        </div>

        <button
          onClick={() => router.push("/emergency/request")}
          className="relative mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 active:scale-[0.99] sm:w-auto"
        >
          <FiPhoneCall className="h-4 w-4" />
          Get Emergency Help
        </button>
      </motion.div>

      {/* ===== Available now ===== */}
      <motion.div initial="hidden" animate="show" custom={1} variants={fadeUp} className="mt-6">
        <h3 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Available now
        </h3>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_NOW.map((item) => (
            <span
              key={item.label}
              className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
            >
              <FiCheckCircle className="h-3.5 w-3.5" />
              {item.icon}
              {item.label}
            </span>
          ))}
        </div>
      </motion.div>

      {/* ===== How it works ===== */}
      <motion.div initial="hidden" animate="show" custom={2} variants={fadeUp} className="mt-8">
        <h3 className="mb-4 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          What happens next
        </h3>
        <div className="rounded-2xl border border-neutral-100 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          {HOW_IT_WORKS.map((step, i) => {
            const Icon = step.icon;
            const isLast = i === HOW_IT_WORKS.length - 1;
            return (
              <div key={step.label} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                    <Icon className="h-4 w-4" />
                  </span>
                  {!isLast && (
                    <span className="my-1 h-full w-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                  )}
                </div>
                <div className={isLast ? "pb-0" : "pb-6"}>
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {step.label}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <FiClock className="h-3.5 w-3.5" />
          Average response time: under 20 minutes
        </p>
      </motion.div>
    </section>
  );
}
