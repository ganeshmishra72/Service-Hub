"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowLeft,
  FiSearch,
  FiX,
  FiChevronRight,
  FiZap,
} from "react-icons/fi";
import { MdAcUnit, MdCleaningServices } from "react-icons/md";
import { GiPipes, GiHammerNails } from "react-icons/gi";

import ServiceCategories from "./Servicecategories";
import PopularServices from "./PopularServices";
import EmergencyService from "./EmergencyService";
import RecentServices from "./RecentServices";

// ==================================================
// TYPES & DATA
// ==================================================

interface ServiceCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  keywords: string[];
  services: string[];
}

const SERVICE_CATALOG: ServiceCategory[] = [
  {
    id: "plumbing",
    name: "Plumbing",
    icon: <GiPipes className="h-5 w-5" />,
    keywords: ["plumber", "plumbing", "pipe", "tap", "leak"],
    services: ["Pipe Repair", "Tap Repair", "Leakage Repair", "Bathroom Plumbing"],
  },
  {
    id: "electrical",
    name: "Electrical",
    icon: <FiZap className="h-5 w-5" />,
    keywords: ["electrician", "electrical", "wiring", "switch", "mcb"],
    services: ["Wiring Repair", "Switch & Socket Repair", "Fan Installation", "MCB & Fuse Repair"],
  },
  {
    id: "ac-repair",
    name: "AC Repair",
    icon: <MdAcUnit className="h-5 w-5" />,
    keywords: ["ac", "ac repair", "air conditioner", "cooling", "gas refill"],
    services: ["AC Servicing", "Gas Refilling", "AC Installation", "AC Uninstallation"],
  },
  {
    id: "cleaning",
    name: "Cleaning",
    icon: <MdCleaningServices className="h-5 w-5" />,
    keywords: ["cleaning", "cleaner", "deep clean", "sofa", "kitchen"],
    services: ["Home Deep Cleaning", "Bathroom Cleaning", "Kitchen Cleaning", "Sofa Cleaning"],
  },
  {
    id: "carpentry",
    name: "Carpentry",
    icon: <GiHammerNails className="h-5 w-5" />,
    keywords: ["carpenter", "carpentry", "furniture", "door"],
    services: ["Furniture Repair", "Door Repair", "Furniture Assembly", "Modular Work"],
  },
];

const POPULAR_SEARCHES = ["Plumber", "Electrician", "AC Repair", "Home Cleaning", "Carpenter"];

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: i * 0.05, ease: "easeOut" as const },
  }),
};

// ==================================================
// COMPONENT
// ==================================================

export default function SearchServices() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SERVICE_CATALOG.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.keywords.some((k) => k.includes(q) || q.includes(k)) ||
        cat.services.some((s) => s.toLowerCase().includes(q))
    );
  }, [query]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl bg-white dark:bg-neutral-950">
      {/* ===== Header / Search bar ===== */}
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-neutral-100 bg-white/95 px-4 py-3 backdrop-blur dark:border-neutral-900 dark:bg-neutral-950/95">
        <button
          aria-label="Go back"
          onClick={() => router.back()}
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
        >
          <FiArrowLeft className="h-5 w-5" />
        </button>

        <div className="mx-auto flex w-full max-w-2xl items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 transition focus-within:border-[#E3C56A] dark:border-neutral-800 dark:bg-neutral-900">
          <FiSearch className="h-4 w-4 flex-none text-neutral-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for plumber, AC repair, electrician..."
            className="w-full bg-transparent text-sm text-neutral-800 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-400"
          />
          {hasQuery && (
            <button
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="flex h-5 w-5 flex-none items-center justify-center rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* ===== Body ===== */}
      <div className="px-4 py-5 sm:px-6 lg:px-0">
        <AnimatePresence mode="wait">
          {!hasQuery && (
            <motion.div
              key="empty"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0 }}
              custom={0}
              variants={fadeUp}
              className="mx-auto w-full max-w-7xl"
            >
              {/* Popular searches */}
              <h2 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Popular searches
              </h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-[#E3C56A] hover:text-[#96730B] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-[#E3B341]"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Service Categories */}
              <div className="mt-10">
                <ServiceCategories embedded />
              </div>

              {/* Popular Services */}
              <div className="mt-10">
                <PopularServices embedded />
              </div>

              {/* Emergency Service */}
              <div className="mt-10">
                <EmergencyService embedded />
              </div>

              {/* Recent Services */}
              <div className="mt-10 mb-4">
                <RecentServices embedded />
              </div>
            </motion.div>
          )}

          {hasQuery && results.length > 0 && (
            <motion.div
              key="results"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0 }}
              className="mx-auto w-full max-w-2xl space-y-6"
            >
              {results.map((cat, i) => (
                <motion.section key={cat.id} custom={i} variants={fadeUp} initial="hidden" animate="show">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                      {cat.icon}
                    </span>
                    <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                      {cat.name}
                    </h2>
                  </div>
                  <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-100 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
                    {cat.services.map((service) => (
                      <button
                        key={service}
                        onClick={() => router.push(`/services/${cat.id}`)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-800/60"
                      >
                        <span className="text-sm text-neutral-800 dark:text-neutral-200">
                          {service}
                        </span>
                        <FiChevronRight className="h-4 w-4 flex-none text-neutral-400" />
                      </button>
                    ))}
                  </div>
                </motion.section>
              ))}
            </motion.div>
          )}

          {hasQuery && results.length === 0 && (
            <motion.div
              key="no-results"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0 }}
              custom={0}
              variants={fadeUp}
              className="mx-auto flex w-full max-w-2xl flex-col items-center py-16 text-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
                <FiSearch className="h-6 w-6" />
              </span>
              <p className="mt-4 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                No services found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Try a different keyword or browse all categories
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}