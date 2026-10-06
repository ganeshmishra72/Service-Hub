// components/provider/ProviderEarnings.tsx
"use client";

import { motion, type Variants } from "motion/react";
import {
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiSun,
  FiTrendingUp,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProviderLayout from "./Layout";

interface SummaryCard {
  label: string;
  value: string;
  hint: string;
  icon: IconType;
  accent: string;
}

interface DayEarning {
  day: string;
  amount: number;
  today?: boolean;
  upcoming?: boolean;
}

const WEEK: DayEarning[] = [
  { day: "Mon", amount: 1120 },
  { day: "Tue", amount: 1340 },
  { day: "Wed", amount: 980 },
  { day: "Thu", amount: 1230 },
  { day: "Fri", amount: 1900 },
  { day: "Sat", amount: 1850, today: true },
  { day: "Sun", amount: 0, upcoming: true },
];

const MONTH_TOTAL = 32650;
const PENDING_EARNINGS = 2150;
const PENDING_JOBS = 3;
const COMPLETED_JOBS = 42;
const AVERAGE_JOB_VALUE = 777;
const PLATFORM_FEE = 2450;
const NET_EARNINGS = 30200;

const TODAY_TOTAL = WEEK.find((entry) => entry.today)?.amount ?? 0;
const WEEK_TOTAL = WEEK.reduce((sum, entry) => sum + entry.amount, 0);
const WEEK_MAX = Math.max(...WEEK.map((entry) => entry.amount));

const formatINR = (value: number): string =>
  `₹${value.toLocaleString("en-IN")}`;

const formatCompact = (value: number): string =>
  value >= 1000 ? `₹${(value / 1000).toFixed(1)}k` : `₹${value}`;

const SUMMARY: SummaryCard[] = [
  {
    label: "Today's Earnings",
    value: formatINR(TODAY_TOTAL),
    hint: "From completed jobs today",
    icon: FiSun,
    accent: "from-amber-500 to-orange-600 shadow-amber-500/30",
  },
  {
    label: "This Week",
    value: formatINR(WEEK_TOTAL),
    hint: "Monday to today",
    icon: FiCalendar,
    accent: "from-indigo-500 to-violet-600 shadow-indigo-500/30",
  },
  {
    label: "This Month",
    value: formatINR(MONTH_TOTAL),
    hint: "Before platform fee",
    icon: FiTrendingUp,
    accent: "from-emerald-500 to-teal-600 shadow-emerald-500/30",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

const CARD_CLASS =
  "rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20";

export default function ProviderEarnings() {
  const grossMonth = NET_EARNINGS + PLATFORM_FEE;
  const netShare = Math.round((NET_EARNINGS / grossMonth) * 100);
  const feeShare = 100 - netShare;

  return (
   <ProviderLayout>
     <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 lg:gap-8"
    >
      <motion.header variants={itemVariants} className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Earnings Summary
        </h1>
        <p className="text-sm text-slate-500 sm:text-base dark:text-neutral-400">
          Track what you have earned across the day, week and month.
        </p>
      </motion.header>

      {/* Period cards */}
      <motion.section
        variants={containerVariants}
        aria-label="Earnings by period"
        className="grid gap-4 sm:grid-cols-3 lg:gap-6"
      >
        {SUMMARY.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              variants={itemVariants}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            >
              <Card className="h-full gap-4 rounded-2xl border-slate-200/70 bg-white/80 p-5 shadow-lg shadow-slate-200/40 backdrop-blur-xl lg:p-6 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
                    {card.label}
                  </p>
                  <p className="text-3xl font-semibold tracking-tight lg:text-4xl">
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    {card.hint}
                  </p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Chart + pending + completed */}
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
        <motion.section
          variants={itemVariants}
          aria-labelledby="weekly-heading"
          className="lg:col-span-2"
        >
          <Card className={`${CARD_CLASS} h-full gap-6`}>
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <h2
                  id="weekly-heading"
                  className="text-lg font-semibold tracking-tight"
                >
                  This week
                </h2>
                <p className="text-sm text-slate-500 dark:text-neutral-400">
                  Daily earnings, Monday to Sunday.
                </p>
              </div>
              <Badge className="rounded-full bg-indigo-100 px-3 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300">
                {formatINR(WEEK_TOTAL)}
              </Badge>
            </div>

            <div
              role="img"
              aria-label={`Daily earnings this week: ${WEEK.map(
                (entry) => `${entry.day} ${formatINR(entry.amount)}`,
              ).join(", ")}`}
              className="flex h-56 items-end gap-3 sm:gap-5"
            >
              {WEEK.map((entry, index) => {
                const height = WEEK_MAX
                  ? Math.max((entry.amount / WEEK_MAX) * 100, entry.upcoming ? 0 : 4)
                  : 0;
                return (
                  <div
                    key={entry.day}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-[11px] font-medium text-slate-500 sm:text-xs dark:text-neutral-400">
                      {entry.upcoming ? "-" : formatCompact(entry.amount)}
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{
                          duration: 0.7,
                          ease: "easeOut",
                          delay: 0.2 + index * 0.06,
                        }}
                        className={`w-full rounded-t-xl ${
                          entry.today
                            ? "bg-gradient-to-t from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/30"
                            : "bg-indigo-200 dark:bg-indigo-400/25"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        entry.today
                          ? "text-indigo-600 dark:text-indigo-300"
                          : "text-slate-500 dark:text-neutral-400"
                      }`}
                    >
                      {entry.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.section>

        <div className="flex flex-col gap-6 lg:gap-8">
          <motion.div variants={itemVariants} whileHover={{ y: -3 }} className="flex-1">
            <Card className="h-full gap-3 rounded-3xl border-amber-200/70 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-xl shadow-amber-200/40 dark:border-amber-400/20 dark:from-amber-500/10 dark:to-orange-500/10 dark:shadow-black/20">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  Pending Earnings
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
                  <FiClock className="h-5 w-5" />
                </span>
              </div>
              <p className="text-3xl font-semibold tracking-tight">
                {formatINR(PENDING_EARNINGS)}
              </p>
              <p className="text-xs text-amber-800/80 dark:text-amber-200/80">
                From {PENDING_JOBS} jobs awaiting payout.
              </p>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} whileHover={{ y: -3 }} className="flex-1">
            <Card className="h-full gap-3 rounded-3xl border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-teal-50 p-6 shadow-xl shadow-emerald-200/40 dark:border-emerald-400/20 dark:from-emerald-500/10 dark:to-teal-500/10 dark:shadow-black/20">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                  Completed Jobs
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
                  <FiCheckCircle className="h-5 w-5" />
                </span>
              </div>
              <p className="text-3xl font-semibold tracking-tight">
                {COMPLETED_JOBS}
              </p>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-200/80">
                This month, average {formatINR(AVERAGE_JOB_VALUE)} per job.
              </p>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Monthly split */}
      <motion.section variants={itemVariants} aria-labelledby="split-heading">
        <Card className={`${CARD_CLASS} gap-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="split-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Monthly breakdown
            </h2>
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              Net earnings{" "}
              <span className="font-semibold text-slate-900 dark:text-neutral-100">
                {formatINR(NET_EARNINGS)}
              </span>
            </p>
          </div>

          <div
            role="img"
            aria-label={`${netShare}% net earnings, ${feeShare}% platform fee`}
            className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
          >
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: `${netShare}%` }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-600"
            />
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: `${feeShare}%` }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
              className="h-full bg-rose-400"
            />
          </div>

          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-indigo-500" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-neutral-400">
                  Net earnings ({netShare}%)
                </dt>
                <dd className="font-semibold">{formatINR(NET_EARNINGS)}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-neutral-400">
                  Platform fee ({feeShare}%)
                </dt>
                <dd className="font-semibold">{formatINR(PLATFORM_FEE)}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-slate-300 dark:bg-neutral-600" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-neutral-400">
                  Average job value
                </dt>
                <dd className="font-semibold">{formatINR(AVERAGE_JOB_VALUE)}</dd>
              </div>
            </div>
          </dl>
        </Card>
      </motion.section>
    </motion.div>
   </ProviderLayout>
  );
}