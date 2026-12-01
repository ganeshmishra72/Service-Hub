// components/provider/ProviderJobs.tsx
"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiLoader,
  FiMapPin,
  FiNavigation,
  FiPlay,
  FiUser,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderRequests, {
  type ServiceRequest,
} from "./Providerrequests";
import ProviderLayout from "./Layout";
import { ErrorState, SkeletonList } from "./Common/StateViews";
import {
  useCompleteBooking,
  useMarkBookingArrived,
  useMarkBookingOnTheWay,
  useProviderBookings,
  useStartBooking,
} from "@/hooks/BookingHooks";
import type { BookingResponse, BookingStatus } from "@/types/booking";

type JobStatus =
  | "Upcoming"
  | "On the way"
  | "Arrived"
  | "In progress"
  | "Completed";
type JobFilter = "All" | JobStatus;
type JobsTab = "schedule" | "requests";

interface Job {
  id: string;
  customer: string;
  service: string;
  time: string;
  location: string;
  price: string;
  status: JobStatus;
}

interface StatusStyle {
  icon: IconType;
  badge: string;
  nextLabel: string | null;
}

const STATUS_FLOW: JobStatus[] = [
  "Upcoming",
  "On the way",
  "Arrived",
  "In progress",
  "Completed",
];

const FILTERS: JobFilter[] = ["All", ...STATUS_FLOW];

/* -------------------------------------------------------------------------- */
/* Real-backend adapter                                                        */
/* -------------------------------------------------------------------------- */

const BOOKING_TO_JOB: Record<BookingStatus, JobStatus | null> = {
  REQUESTED: null,
  MATCHING: null,
  PROVIDER_ASSIGNED: "Upcoming",
  ACCEPTED: "Upcoming",
  ON_THE_WAY: "On the way",
  ARRIVED: "Arrived",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: null,
  REJECTED: null,
  FAILED: null,
};

function toJob(booking: BookingResponse): Job {
  const status = BOOKING_TO_JOB[booking.status];
  const scheduled = new Date(booking.scheduledAt);
  const price = booking.finalPrice ?? booking.estimatedPrice;
  return {
    id: booking.id,
    customer: `Customer ${booking.customerId.slice(0, 8)}`,
    service: booking.problemDescription?.slice(0, 48) || "Service job",
    time: Number.isNaN(scheduled.getTime())
      ? "—"
      : scheduled.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
    location: `Address ${booking.addressId.slice(0, 8)}`,
    price: price === null || price === undefined ? "Price on inspection" : `₹${price}`,
    status: status ?? "Upcoming",
  };
}

function backendErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message || fallback
    );
  }
  return fallback;
}

const STATUS_STYLES: Record<JobStatus, StatusStyle> = {
  Upcoming: {
    icon: FiCalendar,
    badge:
      "bg-indigo-100 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300",
    nextLabel: "Start trip",
  },
  "On the way": {
    icon: FiNavigation,
    badge:
      "bg-sky-100 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300",
    nextLabel: "Mark arrived",
  },
  Arrived: {
    icon: FiMapPin,
    badge:
      "bg-violet-100 text-violet-700 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300",
    nextLabel: "Start work",
  },
  "In progress": {
    icon: FiLoader,
    badge:
      "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300",
    nextLabel: "Complete job",
  },
  Completed: {
    icon: FiCheckCircle,
    badge:
      "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300",
    nextLabel: null,
  },
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function ProviderJobs() {
  const [tab, setTab] = useState<JobsTab>("schedule");
  const [filter, setFilter] = useState<JobFilter>("All");
  const [requestCount, setRequestCount] = useState<number>(0);
  const [advancingId, setAdvancingId] = useState<string | null>(null);

  const bookingsQuery = useProviderBookings();
  const onTheWayMutation = useMarkBookingOnTheWay();
  const arrivedMutation = useMarkBookingArrived();
  const startMutation = useStartBooking();
  const completeMutation = useCompleteBooking();

  const jobs = useMemo<Job[]>(
    () =>
      (bookingsQuery.data ?? [])
        .filter((b) => BOOKING_TO_JOB[b.status] !== null)
        .map(toJob),
    [bookingsQuery.data]
  );

  const handleCountChange = useCallback((count: number): void => {
    setRequestCount(count);
  }, []);

  const handleAccept = useCallback((_request: ServiceRequest): void => {
    // The accept itself already ran in the requests tab (real API + cache
    // invalidation refreshes this schedule). Nothing local to merge.
    toast.success("Booking accepted — see Today's Schedule");
  }, []);

  const handleAdvance = (job: Job): void => {
    if (advancingId) return;
    setAdvancingId(job.id);
    const done = (message: string) => {
      toast.success(message);
      setAdvancingId(null);
    };
    const failed = (error: unknown, fallback: string) => {
      toast.error(backendErrorMessage(error, fallback));
      setAdvancingId(null);
    };
    switch (job.status) {
      case "Upcoming":
        onTheWayMutation.mutate(job.id, {
          onSuccess: () => done("Marked on the way"),
          onError: (e) => failed(e, "Could not update status"),
        });
        break;
      case "On the way":
        arrivedMutation.mutate(job.id, {
          onSuccess: () => done("Marked arrived"),
          onError: (e) => failed(e, "Could not update status"),
        });
        break;
      case "Arrived":
        startMutation.mutate(job.id, {
          onSuccess: () => done("Service started"),
          onError: (e) => failed(e, "Could not update status"),
        });
        break;
      case "In progress":
        completeMutation.mutate(
          { id: job.id },
          {
            onSuccess: () => done("Job completed"),
            onError: (e) => failed(e, "Could not update status"),
          }
        );
        break;
      default:
        setAdvancingId(null);
        break;
    }
  };

  const counts = useMemo(() => {
    const result = { All: jobs.length } as Record<JobFilter, number>;
    STATUS_FLOW.forEach((status) => {
      result[status] = jobs.filter((job) => job.status === status).length;
    });
    return result;
  }, [jobs]);

  const visibleJobs = useMemo(
    () => (filter === "All" ? jobs : jobs.filter((job) => job.status === filter)),
    [jobs, filter],
  );

  const tabs: { id: JobsTab; label: string; count: number }[] = [
    { id: "schedule", label: "Today's Schedule", count: jobs.length },
    { id: "requests", label: "New Requests", count: requestCount },
  ];

  return (
    <ProviderLayout>
        <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 lg:gap-8"
    >
      <motion.header
        variants={itemVariants}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Jobs
          </h1>
          <p className="text-sm text-slate-500 sm:text-base dark:text-neutral-400">
            Manage today&apos;s schedule and respond to new requests.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Jobs sections"
          className="flex w-full gap-1 rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-sm backdrop-blur-xl sm:w-auto dark:border-white/10 dark:bg-neutral-900/70"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`jobs-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`jobs-panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`relative flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 sm:flex-none ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="jobs-tab-active"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/30"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{item.label}</span>
                <span
                  className={`relative rounded-full px-1.5 text-[11px] ${
                    active
                      ? "bg-white/20 text-white"
                      : item.id === "requests" && item.count > 0
                        ? "bg-rose-500 text-white"
                        : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-neutral-400"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </motion.header>

      {/* Today's schedule */}
      <section
        role="tabpanel"
        id="jobs-panel-schedule"
        aria-labelledby="jobs-tab-schedule"
        hidden={tab !== "schedule"}
        className="flex flex-col gap-6"
      >
        <motion.div
          variants={itemVariants}
          role="tablist"
          aria-label="Filter jobs by status"
          className="flex w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-sm backdrop-blur-xl lg:w-fit dark:border-white/10 dark:bg-neutral-900/70"
        >
          {FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item)}
                className={`relative flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="jobs-filter-active"
                    className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70 dark:bg-indigo-500/10 dark:ring-indigo-400/20"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{item}</span>
                <span className="relative rounded-full bg-slate-100 px-1.5 text-[11px] text-slate-500 dark:bg-white/10 dark:text-neutral-400">
                  {counts[item]}
                </span>
              </button>
            );
          })}
        </motion.div>

        <motion.ul variants={itemVariants} className="flex flex-col gap-4">
          {bookingsQuery.isLoading ? (
            <SkeletonList count={3} />
          ) : bookingsQuery.isError ? (
            <ErrorState
              title="Could not load jobs"
              description="The booking service is unreachable. Check that the backend is running and try again."
              errorCode="ERR_JOBS_UNAVAILABLE"
              onRetry={() => bookingsQuery.refetch()}
            />
          ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {visibleJobs.map((job) => {
              const style = STATUS_STYLES[job.status];
              const StatusIcon = style.icon;
              const stepIndex = STATUS_FLOW.indexOf(job.status);
              return (
                <motion.li
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                >
                  <Card className="gap-5 rounded-3xl border-slate-200/70 bg-white/80 p-5 shadow-lg shadow-slate-200/40 backdrop-blur-xl sm:p-6 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                    <div className="grid gap-5 lg:grid-cols-[9rem_1fr_auto] lg:items-center lg:gap-8">
                      {/* Time */}
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                          <FiClock className="h-5 w-5" />
                        </span>
                        <span className="text-base font-semibold tracking-tight">
                          {job.time}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="min-w-0 space-y-2">
                        <p className="truncate text-lg font-semibold tracking-tight">
                          {job.service}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-500 dark:text-neutral-400">
                          <span className="flex items-center gap-1.5">
                            <FiUser className="h-4 w-4" />
                            {job.customer}
                          </span>
                          <span className="flex min-w-0 items-center gap-1.5">
                            <FiMapPin className="h-4 w-4 shrink-0 text-indigo-500" />
                            <span className="truncate">{job.location}</span>
                          </span>
                          <span className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-neutral-100">
                            <FiDollarSign className="h-4 w-4 text-emerald-500" />
                            {job.price}
                          </span>
                        </div>
                      </div>

                      {/* Status + action */}
                      <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                        <Badge
                          className={`gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style.badge}`}
                        >
                          {job.status === "In progress" ? (
                            <motion.span
                              aria-hidden
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                              className="flex"
                            >
                              <StatusIcon className="h-3.5 w-3.5" />
                            </motion.span>
                          ) : (
                            <StatusIcon className="h-3.5 w-3.5" aria-hidden />
                          )}
                          {job.status}
                        </Badge>
                        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                          <Link
                            href={`/provider/job-execution?jobId=${job.id}`}
                            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-neutral-900 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                          >
                            <FiPlay className="h-3.5 w-3.5 fill-current" />
                            Execute Job
                          </Link>
                        </motion.div>
                        {style.nextLabel && (
                          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                            <Button
                              type="button"
                              onClick={() => handleAdvance(job)}
                              disabled={advancingId === job.id}
                              aria-label={`${style.nextLabel} for ${job.service}, ${job.customer}`}
                              className="h-11 gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-white shadow-md shadow-indigo-500/30 hover:from-indigo-500 hover:to-violet-500"
                            >
                              {advancingId === job.id ? "Updating..." : style.nextLabel}
                              <FiArrowRight className="h-4 w-4" />
                            </Button>
                          </motion.div>
                        )}
                      </div>
                    </div>

                    {/* Progress */}
                    <div
                      role="progressbar"
                      aria-label={`Job progress: ${job.status}`}
                      aria-valuemin={1}
                      aria-valuemax={STATUS_FLOW.length}
                      aria-valuenow={stepIndex + 1}
                      className="flex gap-1.5"
                    >
                      {STATUS_FLOW.map((step, index) => (
                        <span
                          key={step}
                          className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
                        >
                          <motion.span
                            initial={false}
                            animate={{ width: index <= stepIndex ? "100%" : "0%" }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="block h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600"
                          />
                        </span>
                      ))}
                    </div>
                  </Card>
                </motion.li>
              );
            })}
          </AnimatePresence>
          )}
        </motion.ul>

        {!bookingsQuery.isLoading && !bookingsQuery.isError && visibleJobs.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-white/15"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
              <FiCalendar className="h-6 w-6" />
            </span>
            <p className="text-base font-semibold">No jobs here</p>
            <p className="max-w-xs text-sm text-slate-500 dark:text-neutral-400">
              There are no {filter.toLowerCase()} jobs right now.
            </p>
          </motion.div>
        )}
      </section>

      {/* New requests (kept mounted so state survives tab switches) */}
      <section
        role="tabpanel"
        id="jobs-panel-requests"
        aria-labelledby="jobs-tab-requests"
        hidden={tab !== "requests"}
      >
        <ProviderRequests
          onAccept={handleAccept}
          onCountChange={handleCountChange}
        />
      </section>
    </motion.div>
    </ProviderLayout>
  );
}