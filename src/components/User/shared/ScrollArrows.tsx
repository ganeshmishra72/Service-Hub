"use client";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export function ScrollArrows({
  canScrollLeft,
  canScrollRight,
  onLeft,
  onRight,
}: {
  canScrollLeft: boolean;
  canScrollRight: boolean;
  onLeft: () => void;
  onRight: () => void;
}) {
  return (
    <div className="hidden items-center gap-2 md:flex lg:hidden">
      <button
        aria-label="Scroll left"
        onClick={onLeft}
        disabled={!canScrollLeft}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-[#E3C56A] hover:text-[#96730B] disabled:cursor-not-allowed disabled:opacity-30 dark:border-neutral-800 dark:text-neutral-300 dark:hover:text-[#E3B341]"
      >
        <FiChevronLeft className="h-4 w-4" />
      </button>
      <button
        aria-label="Scroll right"
        onClick={onRight}
        disabled={!canScrollRight}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-[#E3C56A] hover:text-[#96730B] disabled:cursor-not-allowed disabled:opacity-30 dark:border-neutral-800 dark:text-neutral-300 dark:hover:text-[#E3B341]"
      >
        <FiChevronRight className="h-4 w-4" />
      </button>

    </div>
  );
}