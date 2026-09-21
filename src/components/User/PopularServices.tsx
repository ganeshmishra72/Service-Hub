"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiStar, FiTool, FiChevronLeft, FiChevronRight, FiChevronRight as FiArrow } from "react-icons/fi";
import { MdAcUnit, MdCleaningServices } from "react-icons/md";

import { GiHammerNails } from "react-icons/gi";
import { TbCarFan1 } from "react-icons/tb";

// ==================================================
// TYPES & DATA
// ==================================================

interface Service {
  id: string;
  name: string;
  priceFrom: number;
  rating: number;
  icon: React.ReactNode;
}

const POPULAR_SERVICES: Service[] = [
  { id: "ac-service", name: "AC Service", priceFrom: 399, rating: 4.7, icon: <MdAcUnit className="h-6 w-6" /> },
  { id: "tap-repair", name: "Tap Repair", priceFrom: 199, rating: 4.6, icon: <FiTool className="h-6 w-6" /> },
  { id: "fan-installation", name: "Fan Installation", priceFrom: 299, rating: 4.8, icon: <TbCarFan1 className="h-6 w-6" /> },
  { id: "home-cleaning", name: "Home Cleaning", priceFrom: 349, rating: 4.9, icon: <MdCleaningServices className="h-6 w-6" /> },
  { id: "furniture-assembly", name: "Furniture Assembly", priceFrom: 249, rating: 4.5, icon: <GiHammerNails className="h-6 w-6" /> },
  { id: "geyser-repair", name: "Geyser Repair", priceFrom: 279, rating: 4.6, icon: <FiTool className="h-6 w-6" /> },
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

interface PopularServicesProps {
  onSelectService?: (id: string) => void;
  embedded?: boolean;
}

export default function PopularServices({ onSelectService, embedded = false }: PopularServicesProps) {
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
    if (onSelectService) onSelectService(id);
    else router.push(`/services/${id}`);
  };

  return (
    <section className={embedded ? "w-full" : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-0"}>
      <motion.div
        initial="hidden"
        animate="show"
        custom={0}
        variants={fadeUp}
        className="mb-4 flex items-center justify-between"
      >
        <div>
          <h2 className="text-base font-semibold text-neutral-900 lg:text-lg dark:text-neutral-100">
            Popular Services
          </h2>
          <p className="text-xs text-neutral-500 lg:text-sm dark:text-neutral-400">
            Most booked by customers near you
          </p>
        </div>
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

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-8 bg-gradient-to-r from-white to-transparent dark:from-neutral-950 lg:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-8 bg-gradient-to-l from-white to-transparent dark:from-neutral-950 lg:hidden" />

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:snap-none lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:pb-0 xl:grid-cols-3"
        >
          {POPULAR_SERVICES.map((svc, i) => (
            <motion.button
              key={svc.id}
              custom={i + 1}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              onClick={() => handleSelect(svc.id)}
              className="flex w-[168px] flex-none snap-start flex-col items-start gap-3 rounded-2xl border border-neutral-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#E3C56A] hover:shadow sm:w-[190px] lg:w-full dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="flex w-full items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                  {svc.icon}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                  <FiStar className="h-3 w-3 fill-amber-500 text-amber-500" />
                  {svc.rating}
                </span>
              </div>

              <div className="w-full">
                <p className="text-sm font-semibold leading-tight text-neutral-900 dark:text-neutral-100">
                  {svc.name}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  Starting ₹{svc.priceFrom}
                </p>
              </div>

              <span className="flex items-center gap-1 text-xs font-medium text-[#96730B] dark:text-[#E3B341]">
                Book now <FiArrow className="h-3 w-3" />
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
