"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowLeft,
  FiSearch,
  FiX,
  FiCrosshair,
  FiHome,
  FiBriefcase,
  FiMapPin,
  FiEdit2,
  FiPlus,
  FiCheck,
  FiLoader,
} from "react-icons/fi";

// ==================================================
// TYPES
// ==================================================

type AddressType = "home" | "work" | "other";

interface SavedAddress {
  id: string;
  type: AddressType;
  label: string;
  line: string;
}

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
}

// ==================================================
// MOCK DATA
// ==================================================

const SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: "addr-home",
    type: "home",
    label: "Home",
    line: "B-204, Silver Oak Residency, Savedi Road, Ahilyanagar, Maharashtra 414003",
  },
  {
    id: "addr-work",
    type: "work",
    label: "Work",
    line: "402, Tech Park Tower B, Hinjewadi Phase 1, Pune, Maharashtra 411057",
  },
  {
    id: "addr-other",
    type: "other",
    label: "Mom's Place",
    line: "3rd Floor, Green Valley Apartments, Baner Road, Pune, Maharashtra 411045",
  },
];

// Mock "geocoder" — in a real app this hits a places/autocomplete API.
const ALL_AREAS: SearchResult[] = [
  { id: "a1", title: "Koregaon Park", subtitle: "Pune, Maharashtra" },
  { id: "a2", title: "Baner", subtitle: "Pune, Maharashtra" },
  { id: "a3", title: "Hinjewadi Phase 1", subtitle: "Pune, Maharashtra" },
  { id: "a4", title: "Viman Nagar", subtitle: "Pune, Maharashtra" },
  { id: "a5", title: "Kothrud", subtitle: "Pune, Maharashtra" },
  { id: "a6", title: "Savedi Road", subtitle: "Ahilyanagar, Maharashtra" },
  { id: "a7", title: "Wagholi", subtitle: "Pune, Maharashtra" },
];

function addressIcon(type: AddressType) {
  if (type === "home") return <FiHome className="h-4 w-4" />;
  if (type === "work") return <FiBriefcase className="h-4 w-4" />;
  return <FiMapPin className="h-4 w-4" />;
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, delay: i * 0.04, ease: "easeOut" as const },
  }),
};

// ==================================================
// PAGE
// ==================================================

export default function LocationSelectionPage() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("addr-home");
  const [locating, setLocating] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState<string | null>(null);

  const isSearching = query.trim().length > 0;

  const results = useMemo<SearchResult[]>(() => {
    if (!isSearching) return [];
    const q = query.trim().toLowerCase();
    return ALL_AREAS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)
    );
  }, [query, isSearching]);

  function handleUseCurrentLocation() {
    setLocating(true);
    // TODO: replace with navigator.geolocation + reverse-geocoding call
    setTimeout(() => {
      setLocating(false);
      setDetectedLocation("Savedi Road, Ahilyanagar, Maharashtra");
      setSelectedId("current");
    }, 1200);
  }

  function handleSelectResult(result: SearchResult) {
    setSelectedId(result.id);
    setQuery("");
    setDetectedLocation(`${result.title}, ${result.subtitle}`);
  }

  const canConfirm = selectedId !== "";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl flex-col px-4 py-6 sm:px-6">
      {/* Header */}
      <motion.div
        initial="hidden"
        animate="show"
        custom={0}
        variants={fadeUp}
        className="mb-4 flex items-center gap-3"
      >
        <Link
          href="/"
          aria-label="Back"
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
        >
          <FiArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
            Select Location
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Choose where you need the service
          </p>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div
        initial="hidden"
        animate="show"
        custom={1}
        variants={fadeUp}
        className="mb-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 transition focus-within:border-[#E3C56A] dark:border-neutral-800 dark:bg-neutral-900"
      >
        <FiSearch className="h-4 w-4 flex-none text-neutral-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for area, street name..."
          className="w-full bg-transparent text-sm text-neutral-800 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-400"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="flex-none text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          >
            <FiX className="h-4 w-4" />
          </button>
        )}
      </motion.div>

      {/* ================= SEARCH RESULTS ================= */}
      <AnimatePresence mode="wait">
        {isSearching ? (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="mt-2 overflow-hidden rounded-xl border border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900"
          >
            {results.length > 0 ? (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {results.map((result) => (
                  <li key={result.id}>
                    <button
                      onClick={() => handleSelectResult(result)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    >
                      <FiMapPin className="mt-0.5 h-4 w-4 flex-none text-[#96730B] dark:text-[#E3B341]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {result.title}
                        </p>
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {result.subtitle}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                No matching places found for &ldquo;{query}&rdquo;
              </p>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Use current location */}
            <motion.div initial="hidden" animate="show" custom={2} variants={fadeUp} className="mt-4">
              <button
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="flex w-full items-center gap-3 rounded-xl border border-[#E3C56A] bg-[#FBF3DE] px-4 py-3.5 text-left transition hover:bg-[#F7ECC9] disabled:opacity-70 dark:border-[#B8860B]/30 dark:bg-[#B8860B]/10 dark:hover:bg-[#B8860B]/15"
              >
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white text-[#96730B] dark:bg-neutral-900 dark:text-[#E3B341]">
                  {locating ? (
                    <FiLoader className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <FiCrosshair className="h-4.5 w-4.5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#7A5D08] dark:text-[#E3B341]">
                    {locating ? "Detecting your location…" : "Use current location"}
                  </p>
                  <p className="truncate text-xs text-[#96730B]/80 dark:text-[#E3B341]/70">
                    {detectedLocation && selectedId === "current"
                      ? detectedLocation
                      : "Uses GPS for accurate detection"}
                  </p>
                </div>
                {selectedId === "current" && !locating && (
                  <FiCheck className="ml-auto h-5 w-5 flex-none text-[#96730B] dark:text-[#E3B341]" />
                )}
              </button>
            </motion.div>

            {/* Saved addresses */}
            <motion.div initial="hidden" animate="show" custom={3} variants={fadeUp}>
              <h2 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Saved Addresses
              </h2>
              <div className="divide-y divide-neutral-100 overflow-hidden rounded-xl border border-neutral-100 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
                {SAVED_ADDRESSES.map((addr) => {
                  const selected = selectedId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedId(addr.id)}
                      className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition ${
                        selected
                          ? "bg-[#FBF3DE]/60 dark:bg-[#B8860B]/10"
                          : "hover:bg-neutral-50 dark:hover:bg-neutral-800"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 flex-none items-center justify-center rounded-full ${
                          selected
                            ? "bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]"
                            : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                        }`}
                      >
                        {addressIcon(addr.type)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {addr.label}
                        </p>
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {addr.line}
                        </p>
                      </div>
                      <span
                        aria-label="Edit address"
                        className="flex h-8 w-8 flex-none items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </span>
                      {selected && (
                        <FiCheck className="ml-1 h-5 w-5 flex-none self-center text-[#96730B] dark:text-[#E3B341]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Add new address */}
            <motion.div initial="hidden" animate="show" custom={4} variants={fadeUp}>
              <Link
                href="/addresses/new"
                className="flex w-full items-center gap-3 rounded-xl border border-dashed border-neutral-300 px-4 py-3.5 text-left transition hover:border-[#E3C56A] hover:bg-[#FBF3DE]/40 dark:border-neutral-700 dark:hover:border-[#B8860B]/40 dark:hover:bg-[#B8860B]/5"
              >
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                  <FiPlus className="h-4.5 w-4.5" />
                </span>
                <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  Add New Address
                </p>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm bar */}
      <div className="mt-auto pt-6">
        <button
          disabled={!canConfirm || locating}
          className="w-full rounded-xl bg-[#B8860B] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9C7209] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#E3B341] dark:text-neutral-900 dark:hover:bg-[#d1a437]"
        >
          Change Location
        </button>
      </div>
    </div>
  );
}