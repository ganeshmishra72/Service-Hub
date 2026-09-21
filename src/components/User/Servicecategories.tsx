"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiTool, FiZap, FiDroplet, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { MdAcUnit, MdCleaningServices, MdFormatPaint } from "react-icons/md";
import { GiHammerNails } from "react-icons/gi";
import { FaBug, FaCut, FaTruckMoving } from "react-icons/fa";

// ==================================================
// TYPES & DATA
// ==================================================

interface Category {
  id: string;
  name: string;
  subtitle: string;
  icon: React.ReactNode;
}

const CATEGORIES: Category[] = [
  { id: "plumbing", name: "Plumbing", subtitle: "Taps, pipes & leaks", icon: <FiTool className="h-6 w-6" /> },
  { id: "electrical", name: "Electrical", subtitle: "Wiring & repairs", icon: <FiZap className="h-6 w-6" /> },
  { id: "carpentry", name: "Carpentry", subtitle: "Furniture & fittings", icon: <GiHammerNails className="h-6 w-6" /> },
  { id: "ac-appliance", name: "AC & Appliance", subtitle: "Service & repair", icon: <MdAcUnit className="h-6 w-6" /> },
  { id: "cleaning", name: "Cleaning", subtitle: "Home & office", icon: <MdCleaningServices className="h-6 w-6" /> },
  { id: "painting", name: "Painting", subtitle: "Interior & exterior", icon: <MdFormatPaint className="h-6 w-6" /> },
  { id: "pest-control", name: "Pest Control", subtitle: "Safe & effective", icon: <FaBug className="h-5 w-5" /> },
  { id: "ro-water-purifier", name: "RO & Water Purifier", subtitle: "Install & service", icon: <FiDroplet className="h-6 w-6" /> },
  { id: "salon-at-home", name: "Salon at Home", subtitle: "Grooming & spa", icon: <FaCut className="h-5 w-5" /> },
  { id: "packers-movers", name: "Packers & Movers", subtitle: "Safe relocation", icon: <FaTruckMoving className="h-5 w-5" /> },
];

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: i * 0.04, ease: "easeOut" as const },
  }),
};

// ==================================================
// COMPONENT
// ==================================================

interface ServiceCategoriesProps {
  onSelectCategory?: (id: string) => void;
  /** Set true when rendering inside another screen (e.g. SearchServices) that already provides padding/max-width. */
  embedded?: boolean;
}

export default function ServiceCategories({ onSelectCategory, embedded = false }: ServiceCategoriesProps) {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.7;
    el.scrollBy({ left: direction === "left" ? -amount : amount, behavior: "smooth" });
  };

  const handleSelect = (id: string) => {
    if (onSelectCategory) {
      onSelectCategory(id);
    } else {
      router.push(`/categories/${id}`);
    }
  };

  return (
    <section
      className={
        embedded
          ? "w-full"
          : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-0"
      }
    >
      <motion.div
        initial="hidden"
        animate="show"
        custom={0}
        variants={fadeUp}
        className="mb-4 flex items-center justify-between"
      >
        <div>
          <h2 className="text-base font-semibold text-neutral-900 lg:text-lg dark:text-neutral-100">
            Service Categories
          </h2>
          <p className="text-xs text-neutral-500 lg:text-sm dark:text-neutral-400">
            Browse all the help you can book
          </p>
        </div>

        {/* Slider controls — only relevant while it's still a horizontal slider */}
        <div className="hidden items-center gap-2 md:flex lg:hidden">
          <button
            aria-label="Scroll left"
            onClick={() => scrollByAmount("left")}
            disabled={!canScrollLeft}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-[#E3C56A] hover:text-[#96730B] disabled:cursor-not-allowed disabled:opacity-30 dark:border-neutral-800 dark:text-neutral-300 dark:hover:text-[#E3B341]"
          >
            <FiChevronLeft className="h-4 w-4" />
          </button>
          <button
            aria-label="Scroll right"
            onClick={() => scrollByAmount("right")}
            disabled={!canScrollRight}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:border-[#E3C56A] hover:text-[#96730B] disabled:cursor-not-allowed disabled:opacity-30 dark:border-neutral-800 dark:text-neutral-300 dark:hover:text-[#E3B341]"
          >
            <FiChevronRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>

      {/* Slider track */}
      <div className="relative">
        {/* edge fade hints — only meaningful while horizontally scrolling */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-8 bg-gradient-to-r from-white to-transparent dark:from-neutral-950 lg:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-8 bg-gradient-to-l from-white to-transparent dark:from-neutral-950 lg:hidden" />

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:snap-none lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:pb-0 xl:grid-cols-5"
        >
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.id}
              custom={i + 1}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              onClick={() => handleSelect(cat.id)}
              className="flex w-[136px] flex-none snap-start flex-col items-start gap-3 rounded-2xl border border-neutral-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#E3C56A] hover:shadow dark:border-neutral-800 dark:bg-neutral-900 sm:w-[160px] lg:w-full"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                {cat.icon}
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight text-neutral-900 dark:text-neutral-100">
                  {cat.name}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {cat.subtitle}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}