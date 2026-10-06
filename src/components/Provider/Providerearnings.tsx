// components/provider/ProviderEarnings.tsx
"use client";

import { motion, type Variants } from "motion/react";
import {
  FiArrowDownRight,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiPercent,
  FiSun,
  FiTrendingUp,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ProviderLayout from "./Layout";

interface PeriodEarning {
  label: string;
  amount: number;
  icon: IconType;
  accent: string;
}

interface BreakdownRow {
  label: string;
  value: string;
  icon: IconType;
  tone: string;
}

const PERIODS: PeriodEarning[] = [
  {
    label: "Today's Earnings",
    amount: 1850,
    icon: FiSun,
    accent: "from-amber-500 to-orange-600 shadow-amber-500/30",
  },
  {
    label: "This Week",
    amount: 8420,
    icon: FiCalendar,
    accent: "from-indigo-500 to-violet-600 shadow-indigo-500/30",
  },
  {
    label: "This Month",
    amount: 32650,
    icon: FiTrendingUp,
    accent: "from-emerald-500 to-teal-600 shadow-emerald-500/30",
  },
];

const COMPLETED_JOBS = 42;
const AVERAGE_JOB_VALUE = 777;
const PLATFORM_FEE = 2450;
const NET_EARNINGS = 30200;

const formatINR = (value: number): string =>
  `₹${value.toLocaleString("en-IN")}`;

const BREAKDOWN: BreakdownRow[] = [
  {
    label: "Completed Jobs",
    value: String(COMPLETED_JOBS),
    icon: FiCheckCircle,
    tone: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  },
  {
    label: "Average Job Value",
    value: formatINR(AVERAGE_JOB_VALUE),
    icon: FiBriefcase,
    tone: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20",
  },
  {
    label: "Platform Fee",
    value: formatINR(PLATFORM_FEE),
    icon: FiPercent,
    tone: "bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20",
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
        {PERIODS.map((period) => {
          const Icon = period.icon;
          return (
            <motion.div
              key={period.label}
              variants={itemVariants}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            >
              <Card className="h-full gap-4 overflow-hidden rounded-2xl border-slate-200/70 bg-white/80 p-5 shadow-lg shadow-slate-200/40 backdrop-blur-xl lg:p-6 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${period.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
                    {period.label}
                  </p>
                  <p className="text-3xl font-semibold tracking-tight lg:text-4xl">
                    {formatINR(period.amount)}
                  </p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Breakdown */}
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
        <motion.section
          variants={itemVariants}
          aria-labelledby="breakdown-heading"
          className="lg:col-span-3"
        >
          <Card className="h-full gap-0 overflow-hidden rounded-3xl border-slate-200/70 bg-white/80 p-0 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 p-5 sm:p-6 dark:border-white/10">
              <h2
                id="breakdown-heading"
                className="text-lg font-semibold tracking-tight sm:text-xl"
              >
                Monthly Breakdown
              </h2>
              <Badge className="rounded-full bg-indigo-100 px-3 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300">
                This month
              </Badge>
            </div>

            <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
              {BREAKDOWN.map((row) => {
                const Icon = row.icon;
                return (
                  <motion.li
                    key={row.label}
                    whileHover={{ x: 3 }}
                    className="flex items-center gap-4 p-5 transition-colors hover:bg-slate-50/80 sm:p-6 dark:hover:bg-white/[0.03]"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${row.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="flex-1 text-sm font-medium text-slate-600 sm:text-base dark:text-neutral-300">
                      {row.label}
                    </span>
                    <span className="text-lg font-semibold tracking-tight sm:text-xl">
                      {row.value}
                    </span>
                  </motion.li>
                );
              })}
            </ul>

            <Separator className="bg-slate-200/70 dark:bg-white/10" />

            <div className="flex items-center gap-4 bg-gradient-to-r from-indigo-600 to-violet-700 p-5 text-white sm:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <FiDollarSign className="h-5 w-5" />
              </span>
              <span className="flex-1 text-sm font-medium text-white/85 sm:text-base">
                Net Earnings
              </span>
              <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {formatINR(NET_EARNINGS)}
              </span>
            </div>
          </Card>
        </motion.section>

        {/* Split visual */}
        <motion.aside
          variants={itemVariants}
          aria-label="Earnings split"
          className="lg:col-span-2"
        >
          <Card className="h-full gap-6 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold tracking-tight">
                Where it goes
              </h2>
              <p className="text-sm text-slate-500 dark:text-neutral-400">
                Share of this month&apos;s gross earnings.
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

            <ul className="flex flex-col gap-4">
              <li className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-indigo-500" />
                <span className="flex-1 text-sm text-slate-600 dark:text-neutral-300">
                  Net earnings
                </span>
                <span className="text-sm font-semibold">{netShare}%</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="flex-1 text-sm text-slate-600 dark:text-neutral-300">
                  Platform fee
                </span>
                <span className="text-sm font-semibold">{feeShare}%</span>
              </li>
            </ul>

            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-white/5 dark:text-neutral-300">
              <FiArrowDownRight className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <p>
                {formatINR(PLATFORM_FEE)} was deducted as platform fee across{" "}
                {COMPLETED_JOBS} completed jobs.
              </p>
            </div>
          </Card>
        </motion.aside>
      </div>
    </motion.div>
    </ProviderLayout>
  );
}