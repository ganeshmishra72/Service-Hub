"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiTool, FiArrowLeft } from "react-icons/fi";

interface WorkInProgressProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

export default function WorkInProgress({
  title = "Work in progress",
  description = "We're building this page. Check back soon.",
  backHref = "/home",
  backLabel = "Back to home",
}: WorkInProgressProps) {
  const reduce = useReducedMotion();

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm text-center"
      >
        {/* Icon with pulsing ring */}
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
          {!reduce && (
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#E3B341]/30"
              animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
            <motion.span
              animate={reduce ? undefined : { rotate: [-20, 20, -20] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex"
            >
              <FiTool className="h-9 w-9" />
            </motion.span>
          </span>
        </div>

        <h1 className="mt-6 text-xl font-semibold text-neutral-900 dark:text-neutral-50">{title}</h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{description}</p>

        {/* Shimmering progress bar */}
        <div className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <motion.div
            className="h-full w-1/3 rounded-full bg-[#B8860B] dark:bg-[#E3B341]"
            animate={reduce ? { x: "100%" } : { x: ["-100%", "300%"] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="mt-8 inline-block">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B8860B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9C7209] dark:bg-[#E3B341] dark:text-neutral-950 dark:hover:bg-[#d1a437]"
          >
            <FiArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}