"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiArrowLeft, FiCalendar, FiChevronRight } from "react-icons/fi";
import { useMyBookings } from "@/hooks/BookingHooks";
import { useAuthStore } from "@/store/AuthStore";

const STATUS_STYLES: Record<string, string> = {
  REQUESTED: "bg-blue-50 text-blue-700",
  MATCHING: "bg-blue-50 text-blue-700",
  PROVIDER_ASSIGNED: "bg-violet-50 text-violet-700",
  ACCEPTED: "bg-violet-50 text-violet-700",
  ON_THE_WAY: "bg-amber-50 text-amber-700",
  ARRIVED: "bg-orange-50 text-orange-700",
  IN_PROGRESS: "bg-indigo-50 text-indigo-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-rose-50 text-rose-700",
  REJECTED: "bg-rose-50 text-rose-700",
  FAILED: "bg-rose-50 text-rose-700",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function MyBookings() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (role === "PROVIDER") {
      router.replace("/provider/jobs");
    }
  }, [isAuthenticated, role, router]);

  const { data, isLoading, isError, refetch } = useMyBookings();

  const bookings = useMemo(
    () => [...(data ?? [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [data]
  );

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="max-w-3xl mx-auto px-4 pt-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            aria-label="Go back"
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 transition-colors"
          >
            <FiArrowLeft size={17} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-neutral-900">My Bookings</h1>
            <p className="text-sm text-neutral-500">Track and manage your service bookings</p>
          </div>
        </div>

        {isLoading && (
          <div className="mt-6 space-y-3" aria-label="Loading bookings">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-neutral-100 p-4">
                <div className="h-4 w-1/2 rounded bg-neutral-200" />
                <div className="mt-2 h-3 w-1/3 rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="font-bold text-rose-800">Could not load bookings</p>
            <p className="mt-1 text-sm text-rose-600">Check that the backend is running and try again.</p>
            <button
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && bookings.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-neutral-200 p-10 text-center">
            <p className="font-semibold text-neutral-900">No bookings yet</p>
            <p className="mt-1 text-sm text-neutral-500">Book a service to see it here.</p>
            <button
              onClick={() => router.push("/request/select-service")}
              className="mt-4 rounded-xl bg-[#E3C56A] px-5 py-2.5 text-sm font-bold text-white"
            >
              Book a service
            </button>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {bookings.map((b, i) => {
            const price = b.finalPrice ?? b.estimatedPrice;
            return (
              <motion.button
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => router.push(`/request/booking/${b.id}`)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-100 bg-white px-4 py-4 text-left shadow-sm transition hover:border-[#E3C56A]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#FBF3DE] text-[#96730B]">
                    <FiCalendar size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {b.problemDescription?.slice(0, 48) || "Service booking"}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[b.status] ?? "bg-neutral-100 text-neutral-600"}`}>
                        {b.status.replaceAll("_", " ")}
                      </span>
                      <span className="text-xs text-neutral-500">{formatDate(b.scheduledAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-none items-center gap-2">
                  <span className="text-sm font-semibold text-neutral-900">
                    {price !== null && price !== undefined ? `₹${price}` : "—"}
                  </span>
                  <FiChevronRight className="h-4 w-4 text-neutral-400" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
