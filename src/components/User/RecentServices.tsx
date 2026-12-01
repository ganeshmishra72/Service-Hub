"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiCheckCircle, FiXCircle, FiChevronRight, FiClock } from "react-icons/fi";
import { MdAcUnit } from "react-icons/md";
import { useMyBookings } from "@/hooks/BookingHooks";

// ==================================================
// TYPES & DATA
// ==================================================

type BookingStatus = "completed" | "cancelled" | "active";

interface Booking {
  id: string;
  service: string;
  status: BookingStatus;
  amount: number | null;
  date: string;
  icon: React.ReactNode;
}

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: i * 0.05, ease: "easeOut" as const },
  }),
};

function statusStyle(status: BookingStatus) {
  if (status === "completed")
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400";
  if (status === "cancelled")
    return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400";
  return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400";
}

function statusIcon(status: BookingStatus) {
  if (status === "completed") return <FiCheckCircle className="h-3 w-3" />;
  if (status === "cancelled") return <FiXCircle className="h-3 w-3" />;
  return <FiClock className="h-3 w-3" />;
}

// ==================================================
// COMPONENT
// ==================================================

interface RecentServicesProps {
  onSelectBooking?: (id: string) => void;
  embedded?: boolean;
}

export default function RecentServices({ onSelectBooking, embedded = false }: RecentServicesProps) {
  const router = useRouter();
  const { data, isLoading, isError } = useMyBookings();

  const recentBookings: Booking[] = useMemo(
    () =>
      [...(data ?? [])]
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .slice(0, 3)
        .map((b) => ({
          id: b.id,
          service: b.problemDescription?.slice(0, 48) || "Service booking",
          status:
            b.status === "COMPLETED"
              ? ("completed" as const)
              : b.status === "CANCELLED" || b.status === "REJECTED" || b.status === "FAILED"
                ? ("cancelled" as const)
                : ("active" as const),
          amount: b.finalPrice ?? b.estimatedPrice ?? null,
          date: new Date(b.scheduledAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          icon: <MdAcUnit className="h-5 w-5" />,
        })),
    [data]
  );

  const handleSelect = (id: string) => {
    if (onSelectBooking) onSelectBooking(id);
    else router.push(`/request/booking/${id}`);
  };

  return (
    <section className={embedded ? "w-full" : "mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-0"}>
      <motion.div
        initial="hidden"
        animate="show"
        custom={0}
        variants={fadeUp}
        className="mb-4 flex items-center justify-between"
      >
        <div>
          <h2 className="text-base font-semibold text-neutral-900 lg:text-lg dark:text-neutral-100">
            Recent Services
          </h2>
          <p className="text-xs text-neutral-500 lg:text-sm dark:text-neutral-400">
            Your past bookings at a glance
          </p>
        </div>
      </motion.div>

      <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-100 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
        {isLoading && (
          <div className="space-y-3 p-4" aria-label="Loading recent bookings">
            {[0, 1].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 w-1/2 rounded bg-neutral-200 dark:bg-neutral-800" />
                <div className="mt-2 h-3 w-1/3 rounded bg-neutral-100 dark:bg-neutral-800" />
              </div>
            ))}
          </div>
        )}
        {!isLoading && !isError && recentBookings.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No bookings yet — your recent services will show up here.
          </p>
        )}
        {!isLoading && !isError &&
        recentBookings.map((booking, i) => (
          <motion.button
            key={booking.id}
            custom={i + 1}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            onClick={() => handleSelect(booking.id)}
            className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-800/60"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                {booking.icon}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {booking.service}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${statusStyle(
                      booking.status
                    )}`}
                  >
                    {statusIcon(booking.status)}
                    {booking.status}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {booking.date}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-none items-center gap-2">
              <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {booking.amount !== null ? `₹${booking.amount}` : "—"}
              </span>
              <FiChevronRight className="h-4 w-4 text-neutral-400" />
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
