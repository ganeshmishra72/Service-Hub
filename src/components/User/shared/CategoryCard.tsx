"use client";
import { motion } from "motion/react";
import { fadeUp } from "@/lib/motion-variants";
import type { Category } from "@/lib/services-data";

export function CategoryCard({
  category,
  index,
  onSelect,
}: {
  category: Category;
  index: number;
  onSelect: () => void;
}) {
  return (
    <motion.button
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      onClick={onSelect}
      className="flex w-[136px] flex-none snap-start flex-col items-start gap-3 rounded-2xl border border-neutral-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#E3C56A] hover:shadow dark:border-neutral-800 dark:bg-neutral-900 sm:w-[160px] lg:w-full"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
        {category.icon}
      </span>
      <div>
        <p className="text-sm font-semibold leading-tight text-neutral-900 dark:text-neutral-100">{category.name}</p>
        <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">{category.subtitle}</p>
      </div>
    </motion.button>
  );
}