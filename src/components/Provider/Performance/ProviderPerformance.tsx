// components/Provider/Performance/ProviderPerformance.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  FiAlertCircle,
  FiArrowDownRight,
  FiArrowUpRight,
  FiAward,
  FiCheckCircle,
  FiClock,
  FiHelpCircle,
  FiNavigation,
  FiPercent,
  FiSmile,
  FiStar,
  FiTarget,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ProviderLayout from "../Layout";
import { useMemo } from "react";
import { useProviderBookings, useProviderPerformance } from "@/hooks/BookingHooks";
import { useMyProviderProfile } from "@/hooks/ProviderHooks";
import { useProviderRating } from "@/hooks/ReviewHooks";

interface MetricItem {
  id: string;
  label: string;
  value: string;
  numericVal: number; // 0-100 for the progress bar
  hint: string;
}

export default function ProviderPerformance() {
  const [period, setPeriod] = useState<"30d" | "90d" | "year">("30d");

  const bookingsQuery = useProviderBookings();
  const performanceQuery = useProviderPerformance();
  const profileQuery = useMyProviderProfile();
  const ratingQuery = useProviderRating(profileQuery.data?.id ?? null);

  const periodStart = useMemo(() => {
    const now = new Date();
    if (period === "30d") return new Date(now.getTime() - 30 * 86400000).getTime();
    if (period === "90d") return new Date(now.getTime() - 90 * 86400000).getTime();
    return new Date(now.getFullYear(), 0, 1).getTime();
  }, [period]);

  const inPeriod = useMemo(
    () => (bookingsQuery.data ?? []).filter((b) => new Date(b.updatedAt).getTime() >= periodStart),
    [bookingsQuery.data, periodStart]
  );
  const completed = useMemo(
    () => inPeriod.filter((b) => b.status === "COMPLETED"),
    [inPeriod]
  );
  const terminal = useMemo(
    () =>
      inPeriod.filter((b) =>
        ["COMPLETED", "CANCELLED", "REJECTED", "FAILED"].includes(b.status)
      ),
    [inPeriod]
  );
  const completionRate = terminal.length > 0 ? Math.round((completed.length / terminal.length) * 100) : 0;
  const averageRating = ratingQuery.data?.averageRating ?? 0;
  const totalReviews = ratingQuery.data?.totalReviews ?? 0;

  const metrics: MetricItem[] = [
    {
      id: "jobs-completed",
      label: "Jobs Completed",
      value: String(completed.length),
      numericVal: Math.min(completed.length * 10, 100),
      hint: "Completed bookings in the selected period (live records).",
    },
    {
      id: "completion-rate",
      label: "Completion Rate",
      value: `${completionRate}%`,
      numericVal: completionRate,
      hint: "Completed share of terminal bookings in the selected period.",
    },
    {
      id: "average-rating",
      label: "Average Rating",
      value: totalReviews > 0 ? `${averageRating.toFixed(1)} / 5.0` : "No ratings",
      numericVal: totalReviews > 0 ? (averageRating / 5) * 100 : 0,
      hint: `Calculated from ${totalReviews} published review(s).`,
    },
    {
      id: "total-reviews",
      label: "Total Reviews",
      value: String(totalReviews),
      numericVal: Math.min(totalReviews * 10, 100),
      hint: "Published reviews for this provider.",
    },
  ];

  const monthlyTrend = useMemo(() => {
    const buckets: { month: string; jobs: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        jobs: 0,
      });
    }
    (bookingsQuery.data ?? [])
      .filter((b) => b.status === "COMPLETED")
      .forEach((b) => {
        const t = new Date(b.updatedAt);
        const key = t.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
        const bucket = buckets.find(
          (x, i) =>
            new Date(now.getFullYear(), now.getMonth() - (5 - i), 1).toLocaleDateString("en-IN", {
              month: "short",
              year: "numeric",
            }) === key
        );
        if (bucket) bucket.jobs += 1;
      });
    return buckets;
  }, [bookingsQuery.data]);

  const monthlyTrendTotal = monthlyTrend.reduce((s, b) => s + b.jobs, 0);
  const monthlyTrendMax = Math.max(...monthlyTrend.map((b) => b.jobs), 0);

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6 lg:gap-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Performance Dashboard
              </h1>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                Tier: Platinum Pro
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
              Live operational scores computed from your booking and review records.
            </p>
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-white/90 p-1 shadow-sm dark:border-white/10 dark:bg-neutral-900">
            <button
              onClick={() => setPeriod("30d")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                period === "30d"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-neutral-400"
              }`}
            >
              Last 30 Days
            </button>
            <button
              onClick={() => setPeriod("90d")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                period === "90d"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-neutral-400"
              }`}
            >
              Last 90 Days
            </button>
            <button
              onClick={() => setPeriod("year")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                period === "year"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-neutral-400"
              }`}
            >
              This Year
            </button>
          </div>
        </div>

        {/* VERIFICATION & RATING SUMMARY (live facts only) */}
        <Card className="relative overflow-hidden rounded-3xl border-slate-200/80 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl dark:border-white/10">
          <div className="absolute right-0 top-0 h-64 w-64 translate-x-12 -translate-y-12 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg text-white">
                <FiAward className="h-8 w-8" />
              </span>
              <div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-200">
                  {profileQuery.data ? `VERIFICATION: ${profileQuery.data.verificationStatus}` : "PROVIDER PROFILE"}
                </span>
                <h2 className="mt-1 text-2xl font-black">
                  {totalReviews > 0 ? `${averageRating.toFixed(1)} average rating` : "No ratings yet"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  {completed.length} completed job(s) in the selected period. Acceptance, arrival,
                  and response-time tracking are not supported by the backend and are not shown.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* 7 KEY METRICS STAT CARDS & PROGRESS BARS */}
        <div>
          <h3 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
            Operational Benchmarks & Scorecards
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {metrics.map((metric) => (
              <Card
                key={metric.id}
                className="gap-3 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm transition hover:border-indigo-300 dark:border-white/10 dark:bg-neutral-900/80"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                    {metric.label}
                  </span>
                  <Badge className="bg-indigo-100 text-[10px] font-semibold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                    Live
                  </Badge>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    {metric.value}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min(metric.numericVal, 100)}%`,
                      }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                    />
                  </div>
                </div>

                <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-white/5 dark:text-neutral-400">
                  {metric.hint}
                </p>
              </Card>
            ))}
          </div>
        </div>

        {/* CHARTS: 6-MONTH JOBS COMPLETED TREND (live records) */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Monthly Completed Jobs Bar Chart */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Completed Jobs Trend
                </h3>
                <p className="text-xs text-slate-500">
                  Live completed-job counts per month
                </p>
              </div>
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {monthlyTrendTotal} total
              </Badge>
            </div>

            <div className="mt-8 flex h-52 items-end justify-between gap-3 sm:gap-6">
              {monthlyTrend.map((item) => {
                const heightPct = monthlyTrendMax > 0 ? Math.max(Math.round((item.jobs / monthlyTrendMax) * 100), 6) : 6;
                return (
                  <div
                    key={item.month}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <div className="pointer-events-none absolute -top-8 hidden rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white shadow group-hover:block dark:bg-white dark:text-slate-900">
                      {item.jobs} jobs
                    </div>

                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-xl bg-gradient-to-t from-indigo-600 to-violet-500 transition-all duration-300 group-hover:from-indigo-500 group-hover:to-violet-400 shadow-sm"
                    />

                    <span className="mt-2 text-xs font-semibold text-slate-600 dark:text-neutral-300">
                      {item.month}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {item.jobs}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Customer Satisfaction (no CSAT backend metric: rating summary instead) */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Review Summary
                </h3>
                <p className="text-xs text-slate-500">
                  Live published-review aggregate (CSAT tracking is not supported)
                </p>
              </div>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {totalReviews} reviews
              </Badge>
            </div>

            <div className="mt-8 flex h-52 flex-col items-center justify-center gap-2">
              <span className="text-5xl font-black text-slate-900 dark:text-white">
                {totalReviews > 0 ? averageRating.toFixed(1) : "—"}
              </span>
              <span className="text-xs text-slate-500">
                {totalReviews > 0
                  ? `Average of ${totalReviews} published review(s)`
                  : "No published reviews yet"}
              </span>
            </div>
          </Card>
        </div>

        {/* TIPS: no recommendation backend — static product guidance only */}
        <Card className="rounded-3xl border-indigo-200/70 bg-gradient-to-br from-indigo-50/50 to-white p-6 shadow-sm dark:border-indigo-500/20 dark:from-neutral-900 dark:to-neutral-900/50">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
              <FiZap className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Pro Growth Guidance
              </h4>
              <p className="text-xs text-slate-600 dark:text-neutral-300">
                • Completed jobs and steady ratings build your public profile.
              </p>
              <p className="text-xs text-slate-600 dark:text-neutral-300">
                • Personalized earning tips are unavailable: no analytics backend exists.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </ProviderLayout>
  );
}
