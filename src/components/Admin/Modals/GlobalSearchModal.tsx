// components/Admin/Modals/GlobalSearchModal.tsx
"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowRight,
  FiBriefcase,
  FiCalendar,
  FiCornerDownLeft,
  FiSearch,
  FiTool,
  FiUser,
  FiX,
} from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useAdminBookings } from "@/hooks/AdminHooks";
import { useAllProviders } from "@/hooks/ProviderHooks";
import { useServices } from "@/hooks/ServiceHook";
import { Badge } from "@/components/ui/badge";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBooking?: (bookingId: string) => void;
}

export default function GlobalSearchModal({
  isOpen,
  onClose,
  onSelectBooking,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const bookingsQuery = useAdminBookings();
  const providersQuery = useAllProviders();
  const servicesQuery = useServices();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        // Toggle from outside if needed
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Search matches (live records only)
  const lower = query.toLowerCase().trim();

  const allBookings = bookingsQuery.data ?? [];
  const allProviders = providersQuery.data ?? [];
  const allServices = Array.isArray(servicesQuery.data) ? servicesQuery.data : [];

  const matchBooking = (b: (typeof allBookings)[number]) =>
    !lower ||
    b.id.toLowerCase().includes(lower) ||
    b.customerId.toLowerCase().includes(lower) ||
    b.serviceId.toLowerCase().includes(lower) ||
    (b.providerId ?? "").toLowerCase().includes(lower) ||
    b.status.toLowerCase().includes(lower);

  const matchProvider = (p: (typeof allProviders)[number]) =>
    !lower ||
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(lower) ||
    (p.phone ?? "").includes(lower) ||
    p.id.toLowerCase().includes(lower);

  const matchService = (s: (typeof allServices)[number]) =>
    !lower ||
    s.name.toLowerCase().includes(lower) ||
    (s.description ?? "").toLowerCase().includes(lower);

  const matchedBookings = allBookings.filter(matchBooking).slice(0, 5);
  const matchedProviders = allProviders.filter(matchProvider).slice(0, 5);
  const matchedServices = allServices.filter(matchService).slice(0, 5);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Admin Spotlight Search"
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: "spring", stiffness: 450, damping: 32 }}
            className="relative flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            {/* Search Input Header */}
            <div className="flex items-center border-b border-slate-200/80 px-4 dark:border-white/10">
              <FiSearch className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customers, providers, booking IDs, services..."
                className="h-14 w-full bg-transparent px-3 text-base text-slate-900 placeholder:text-slate-400 outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {/* Results List */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
              {/* Bookings Section */}
              {matchedBookings.length > 0 && (
                <div>
                  <p className="mb-2 font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Bookings & Work Orders
                  </p>
                  <div className="space-y-1.5">
                    {matchedBookings.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => {
                          onSelectBooking?.(b.id);
                          go("/admin/bookings");
                        }}
                        className="group flex cursor-pointer items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/50 dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            <FiCalendar className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900 dark:text-white">
                                #{b.id.slice(0, 8).toUpperCase()}
                              </span>
                              <Badge className="bg-slate-200/80 text-slate-800 text-[10px] dark:bg-white/10 dark:text-neutral-200">
                                {b.status.replaceAll("_", " ")}
                              </Badge>
                            </div>
                            <p className="text-slate-600 dark:text-neutral-400">
                              Service {b.serviceId.slice(0, 8)} • Customer {b.customerId.slice(0, 8)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            ₹{(b.finalPrice ?? b.estimatedPrice ?? 0).toLocaleString("en-IN")}
                          </span>
                          <FiArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Providers Section */}
              {matchedProviders.length > 0 && (
                <div>
                  <p className="mb-2 font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Service Providers
                  </p>
                  <div className="space-y-1.5">
                    {matchedProviders.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => go("/admin/providers")}
                        className="group flex cursor-pointer items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            <FiBriefcase className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {p.firstName} {p.lastName}
                            </p>
                            <p className="text-slate-500">
                              {p.verificationStatus} • {p.availability ? "Available" : "Offline"}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-emerald-50 text-emerald-700 text-[10px] dark:bg-emerald-500/15 dark:text-emerald-300">
                          {p.phone || "No phone"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Services Section */}
              {matchedServices.length > 0 && (
                <div>
                  <p className="mb-2 font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Marketplace Catalog Services
                  </p>
                  <div className="space-y-1.5">
                    {matchedServices.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => go("/admin/services")}
                        className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                            <FiTool className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {s.name}
                            </p>
                            <p className="text-slate-500">{s.categoryName || "Catalog service"}</p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-700 dark:text-neutral-300">
                          From ₹{s.basePrice}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/80 px-4 py-2.5 text-[11px] text-slate-500 dark:border-white/10 dark:bg-neutral-950/50 dark:text-neutral-400">
              <div className="flex items-center gap-3">
                <span>
                  Press <kbd className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] dark:bg-neutral-800">ESC</kbd> to exit
                </span>
                <span>
                  <kbd className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] dark:bg-neutral-800">↵</kbd> to select
                </span>
              </div>
              <span>ServiceHub Global Admin Index</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
