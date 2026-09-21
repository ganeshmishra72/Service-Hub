"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiCheckCircle, FiXCircle, FiChevronRight } from "react-icons/fi";
import { MdAcUnit } from "react-icons/md";
import { GiPipes } from "react-icons/gi";
import { FiZap } from "react-icons/fi";

// ==================================================
// TYPES & DATA
// ==================================================

type BookingStatus = "completed" | "cancelled";

interface Booking {
  id: string;
  service: string;
  status: BookingStatus;
  amount: number | null;
  date: string;
  icon: React.ReactNode;
}

const RECENT_BOOKINGS: Booking[] = [
  { id: "bk-1042", service: "AC Repair", status: "completed", amount: 650, date: "12 Sep 2026", icon: <MdAcUnit className="h-5 w-5" /> },
  { id: "bk-1038", service: "Plumbing", status: "completed", amount: 350, date: "08 Sep 2026", icon: <GiPipes className="h-5 w-5" /> },
  { id: "bk-1029", service: "Electrician", status: "cancelled", amount: null, date: "02 Sep 2026", icon: <FiZap className="h-5 w-5" /> },
];

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: i * 0.05, ease: "easeOut" as const },
  }),
};

function statusStyle(status: BookingStatus) {
  return status === "completed"
    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
    : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400";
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

  const handleSelect = (id: string) => {
    if (onSelectBooking) onSelectBooking(id);
    else router.push(`/bookings/${id}`);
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
        {RECENT_BOOKINGS.map((booking, i) => (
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
                    {booking.status === "completed" ? (
                      <FiCheckCircle className="h-3 w-3" />
                    ) : (
                      <FiXCircle className="h-3 w-3" />
                    )}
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
