"use client";
import { useMemo, useState, cloneElement, isValidElement } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { FiSearch, FiX } from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { ServiceCard } from "@/components/User/shared/ServiceCard";
import { CATEGORIES, SERVICES } from "@/lib/services-data";

export function SelectService() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return SERVICES.filter((s) => {
      const matchesCategory = activeCategory === "all" || s.categoryId === activeCategory;
      const matchesQuery = s.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [query, activeCategory]);

  const popular = useMemo(() => SERVICES.filter((s) => s.popular), []);
  const selectedService = SERVICES.find((s) => s.id === selectedId);
  const activeLabel = CATEGORIES.find((c) => c.id === activeCategory)?.name ?? "All services";

  return (
    <div className="min-h-screen bg-white pb-28 dark:bg-neutral-950">
      <FlowHeader title="Select a service" step={1} totalSteps={7} />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-0">
        <div className="relative mb-6 max-w-2xl">
          <FiSearch size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for plumber, AC repair, electrician…"
            className="w-full rounded-2xl border border-neutral-200 bg-white py-3.5 pl-11 pr-10 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-[#E3C56A] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <AnimatePresence>
            {query && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400"
              >
                <FiX size={16} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="-mx-4 mb-7 flex gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
          <CategoryChip label="All" active={activeCategory === "all"} onClick={() => setActiveCategory("all")} />
          {CATEGORIES.map((cat) => (
            <CategoryChip
              key={cat.id}
              label={cat.name}
              icon={cat.icon}
              active={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            />
          ))}
        </div>

        {activeCategory === "all" && !query && (
          <div className="mb-8">
            <h2 className="mb-3 text-sm font-semibold text-neutral-500 dark:text-neutral-400">Popular right now</h2>
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
              {popular.map((s, i) => (
                <ServiceCard key={s.id} service={s} index={i} variant="full" selected={selectedId === s.id} onSelect={() => setSelectedId(s.id)} />
              ))}
            </div>
          </div>
        )}

        <h2 className="mb-3 text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          {query ? `Results for "${query}"` : activeCategory === "all" ? "All services" : activeLabel}
        </h2>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-neutral-200 py-16 text-center dark:border-neutral-800">
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">No services found</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Try a different search term or category</p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <AnimatePresence>
              {filtered.map((s, i) => (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                >
                  <ServiceCard service={s} variant="full" selected={selectedId === s.id} onSelect={() => setSelectedId(s.id)} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedId && selectedService && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-100 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/95"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">{selectedService.name}</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Starting <span className="font-medium text-[#96730B] dark:text-[#E3B341]">₹{selectedService.priceFrom}</span>
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push(`/request/describe-problem?service=${selectedId}`)}
                className="shrink-0 rounded-xl bg-[#E3C56A] px-6 py-3 text-sm font-semibold text-neutral-900 shadow-sm"
              >
                Continue
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CategoryChip({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  const smallIcon = icon && isValidElement(icon) ? cloneElement(icon as React.ReactElement<{ className?: string }>, { className: "h-3.5 w-3.5" }) : icon;
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${
        active
          ? "border-[#E3C56A] bg-[#E3C56A] text-neutral-900"
          : "border-neutral-200 bg-white text-neutral-600 hover:border-[#E3C56A] hover:text-[#96730B] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-[#E3B341]"
      }`}
    >
      {smallIcon}
      {label}
    </button>
  );
}