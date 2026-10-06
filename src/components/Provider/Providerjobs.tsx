// components/provider/ProviderJobs.tsx
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiLoader,
  FiMapPin,
  FiUser,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";

type JobStatus = "Completed" | "In Progress" | "Upcoming";
type JobFilter = "All" | JobStatus;

interface Job {
  id: string;
  time: string;
  title: string;
  customer: string;
  distance: string;
  status: JobStatus;
}

interface StatusStyle {
  icon: IconType;
  badge: string;
  dot: string;
}

const FILTERS: JobFilter[] = ["All", "Upcoming", "In Progress", "Completed"];

const JOBS: Job[] = [
  {
    id: "job-1",
    time: "09:30 AM",
    title: "AC Repair",
    customer: "Rahul",
    distance: "2.4 km",
    status: "Completed",
  },
  {
    id: "job-2",
    time: "12:00 PM",
    title: "Tap Repair",
    customer: "Amit",
    distance: "1.8 km",
    status: "In Progress",
  },
  {
    id: "job-3",
    time: "04:00 PM",
    title: "Fan Installation",
    customer: "Priya",
    distance: "3.1 km",
    status: "Upcoming",
  },
];

const STATUS_STYLES: Record<JobStatus, StatusStyle> = {
  Completed: {
    icon: FiCheckCircle,
    badge:
      "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  "In Progress": {
    icon: FiLoader,
    badge:
      "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  Upcoming: {
    icon: FiCalendar,
    badge:
      "bg-indigo-100 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300",
    dot: "bg-indigo-500",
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
  const [filter, setFilter] = useState<JobFilter>("All");

  const counts = useMemo<Record<JobFilter, number>>(
    () => ({
      All: JOBS.length,
      Upcoming: JOBS.filter((j) => j.status === "Upcoming").length,
      "In Progress": JOBS.filter((j) => j.status === "In Progress").length,
      Completed: JOBS.filter((j) => j.status === "Completed").length,
    }),
    [],
  );

  const visibleJobs = useMemo(
    () => (filter === "All" ? JOBS : JOBS.filter((j) => j.status === filter)),
    [filter],
  );

  const handleOpenJob = (id: string): void => {
    // TODO: navigate to job details
    void id;
  };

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
            Today&apos;s Jobs
          </h1>
          <p className="text-sm text-slate-500 sm:text-base dark:text-neutral-400">
            {counts.All} jobs scheduled for today.
          </p>
        </div>

        {/* Filters */}
        <div
          role="tablist"
          aria-label="Filter jobs by status"
          className="flex w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-sm backdrop-blur-xl lg:w-auto dark:border-white/10 dark:bg-neutral-900/70"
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
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="jobs-filter-active"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/30"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{item}</span>
                <span
                  className={`relative rounded-full px-1.5 text-[11px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-neutral-400"
                  }`}
                >
                  {counts[item]}
                </span>
              </button>
            );
          })}
        </div>
      </motion.header>

      {/* Jobs list */}
      <motion.section variants={itemVariants} aria-label="Jobs list">
        <ul className="flex flex-col gap-4">
          <AnimatePresence initial={false} mode="popLayout">
            {visibleJobs.map((job) => {
              const style = STATUS_STYLES[job.status];
              const StatusIcon = style.icon;
              const inProgress = job.status === "In Progress";
              return (
                <motion.li
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                >
                  <Card className="flex-col gap-4 rounded-3xl border-slate-200/70 bg-white/80 p-5 shadow-lg shadow-slate-200/40 backdrop-blur-xl sm:flex-row sm:items-center sm:gap-6 sm:p-6 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                    {/* Time */}
                    <div className="flex items-center gap-3 sm:w-36 sm:shrink-0">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                        <FiClock className="h-5 w-5" />
                      </span>
                      <span className="text-base font-semibold tracking-tight">
                        {job.time}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="truncate text-lg font-semibold tracking-tight">
                        {job.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-500 dark:text-neutral-400">
                        <span className="flex items-center gap-1.5">
                          <FiUser className="h-4 w-4" />
                          Customer: {job.customer}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <FiMapPin className="h-4 w-4 text-indigo-500" />
                          {job.distance}
                        </span>
                      </div>
                    </div>

                    {/* Status + action */}
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <Badge
                        className={`gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style.badge}`}
                      >
                        {inProgress ? (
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
                        Status: {job.status}
                      </Badge>
                      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenJob(job.id)}
                          aria-label={`Open ${job.title} for ${job.customer}`}
                          className="h-11 w-11 rounded-xl text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                        >
                          <FiArrowRight className="h-5 w-5" />
                        </Button>
                      </motion.div>
                    </div>
                  </Card>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        {visibleJobs.length === 0 && (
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
      </motion.section>
    </motion.div>
    </ProviderLayout>

   
  );
}