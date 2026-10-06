"use client";
import { motion } from "motion/react";
import { FiStar, FiCheck, FiChevronRight } from "react-icons/fi";
import { fadeUp } from "@/lib/motion-variants";
import type { Service } from "@/lib/services-data";

interface ServiceCardProps {
  service: Service;
  index?: number;
  onSelect: () => void;
  selected?: boolean;
  /** compact = home "Popular Services" rail. full = request-flow picker (adds description + selected ring + Popular badge). */
  variant?: "compact" | "full";
}

export function ServiceCard({ service, index = 0, onSelect, selected = false, variant = "compact" }: ServiceCardProps) {
  return (
    <motion.button
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      onClick={onSelect}
      className={`relative flex w-[168px] flex-none snap-start flex-col items-start gap-3 rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow dark:bg-neutral-900 sm:w-[190px] lg:w-full ${
        selected
          ? "border-[#E3C56A] ring-1 ring-[#E3C56A]"
          : "border-neutral-100 hover:border-[#E3C56A] dark:border-neutral-800"
      }`}
    >
      {service.popular && variant === "full" && (
        <span className="absolute right-3 top-3 rounded-full bg-[#FBF3DE] px-2 py-0.5 text-[10px] font-medium text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
          Popular

        </span>
      )}

      <div className="flex w-full items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
          {service.icon}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
          <FiStar className="h-3 w-3 fill-amber-500 text-amber-500" />
          {service.rating}
        </span>
      </div>

      <div className="w-full">
        <p className="text-sm font-semibold leading-tight text-neutral-900 dark:text-neutral-100">{service.name}</p>
        {variant === "full" && (
          <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">{service.description}</p>
        )}
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Starting ₹{service.priceFrom}</p>
      </div>

      {variant === "compact" ? (
        <span className="flex items-center gap-1 text-xs font-medium text-[#96730B] dark:text-[#E3B341]">
          Book now <FiChevronRight className="h-3 w-3" />
        </span>
      ) : (
        selected && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#E3C56A] text-white shadow-sm"

          >
            <FiCheck size={13} />
          </motion.div>
        )
      )}
    </motion.button>
  );
}