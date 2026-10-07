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
import toast from "react-hot-toast";

interface MetricItem {
  id: string;
  label: string;
  value: string;
  numericVal: number; // 0 - 100 or relative
  target: string;
  targetNumeric: number;
  trend: string;
  trendDirection: "up" | "down" | "neutral";
  isPositive: boolean;
  status: "Excellent" | "Good" | "Needs Attention";
  hint: string;
}

const PERFORMANCE_METRICS: MetricItem[] = [
  {
    id: "jobs-completed",
    label: "Jobs Completed",
    value: "184",
    numericVal: 184,
    target: "150 / mo",
    targetNumeric: 150,
    trend: "+14.2% vs last month",
    trendDirection: "up",
    isPositive: true,
    status: "Excellent",
    hint: "Consistently exceeding minimum monthly activity target.",
  },
  {
    id: "acceptance-rate",
    label: "Acceptance Rate",
    value: "96.4%",
    numericVal: 96.4,
    target: "Min 90%",
    targetNumeric: 90,
    trend: "+2.1% this week",
    trendDirection: "up",
    isPositive: true,
    status: "Excellent",
    hint: "96 out of every 100 job requests accepted without skipping.",
  },
  {
    id: "cancellation-rate",
    label: "Cancellation Rate",
    value: "1.6%",
    numericVal: 1.6,
    target: "Below 3.0%",
    targetNumeric: 3.0,
    trend: "-0.5% decrease",
    trendDirection: "down",
    isPositive: true, // Lower cancellation is good
    status: "Excellent",
    hint: "Very low drop-off; guarantees dependable customer reliability.",
  },
  {
    id: "average-rating",
    label: "Average Rating",
    value: "4.88 / 5.0",
    numericVal: 97.6, // (4.88 / 5) * 100
    target: "Min 4.5",
    targetNumeric: 90,
    trend: "+0.04 stars",
    trendDirection: "up",
    isPositive: true,
    status: "Excellent",
    hint: "Calculated from 128 verified customer reviews.",
  },
  {
    id: "response-time",
    label: "Avg. Response Time",
    value: "3.2 mins",
    numericVal: 85, // out of 100 performance scale
    target: "Under 5 mins",
    targetNumeric: 70,
    trend: "45s faster",
    trendDirection: "up",
    isPositive: true,
    status: "Excellent",
    hint: "Average time to accept or respond to new dispatch pings.",
  },
  {
    id: "on-time-arrival",
    label: "On-Time Arrival",
    value: "98.1%",
    numericVal: 98.1,
    target: "Min 95%",
    targetNumeric: 95,
    trend: "+1.2% punctuality",
    trendDirection: "up",
    isPositive: true,
    status: "Excellent",
    hint: "Arrived within scheduled customer time slot.",
  },
  {
    id: "customer-satisfaction",
    label: "Customer Satisfaction (CSAT)",
    value: "97.4%",
    numericVal: 97.4,
    target: "Min 92%",
    targetNumeric: 92,
    trend: "+2.8% satisfaction",
    trendDirection: "up",
    isPositive: true,
    status: "Excellent",
    hint: "Percentage of customers giving 4 or 5 stars post-service.",
  },
];

const MONTHLY_TREND = [
  { month: "May", jobs: 122, csat: 94 },
  { month: "Jun", jobs: 145, csat: 95 },
  { month: "Jul", jobs: 158, csat: 96 },
  { month: "Aug", jobs: 164, csat: 96 },
  { month: "Sep", jobs: 172, csat: 97 },
  { month: "Oct (MTD)", jobs: 184, csat: 98 },
];

export default function ProviderPerformance() {
  const [period, setPeriod] = useState<"30d" | "90d" | "year">("30d");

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
              Real-time operational scores, acceptance velocity, arrival reliability, and service benchmarks.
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

        {/* TOP TIER BADGE HERO */}
        <Card className="relative overflow-hidden rounded-3xl border-slate-200/80 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl dark:border-white/10">
          <div className="absolute right-0 top-0 h-64 w-64 translate-x-12 -translate-y-12 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/30 text-white">
                <FiAward className="h-8 w-8" />
              </span>
              <div>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                  TOP 5% OF SERVICEHUB PARTNERS
                </span>
                <h2 className="mt-1 text-2xl font-black">
                  Platinum Elite Provider
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  You maintain 96%+ acceptance and 4.8+ rating. Enjoy 2% lower platform fees and priority job dispatch.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 border-t border-white/10 pt-4 sm:border-t-0 sm:pt-0">
              <div className="text-center">
                <span className="text-2xl font-black text-amber-300">₹0</span>
                <p className="text-[10px] text-slate-400">Security Deposit</p>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center">
                <span className="text-2xl font-black text-emerald-300">8%</span>
                <p className="text-[10px] text-slate-400">Reduced Comm.</p>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center">
                <span className="text-2xl font-black text-sky-300">Instant</span>
                <p className="text-[10px] text-slate-400">Payouts</p>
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
            {PERFORMANCE_METRICS.map((metric) => (
              <Card
                key={metric.id}
                className="gap-3 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm transition hover:border-indigo-300 dark:border-white/10 dark:bg-neutral-900/80"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                    {metric.label}
                  </span>
                  <Badge className="bg-emerald-100 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {metric.status}
                  </Badge>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    {metric.value}
                  </span>
                  <span
                    className={`flex items-center text-xs font-semibold ${
                      metric.isPositive ? "text-emerald-600" : "text-rose-500"
                    }`}
                  >
                    {metric.trendDirection === "up" ? (
                      <FiArrowUpRight className="mr-0.5" />
                    ) : (
                      <FiArrowDownRight className="mr-0.5" />
                    )}
                    {metric.trend}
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
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Target: {metric.target}</span>
                    <span>Achieved: {metric.value}</span>
                  </div>
                </div>

                <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-white/5 dark:text-neutral-400">
                  {metric.hint}
                </p>
              </Card>
            ))}
          </div>
        </div>

        {/* CHARTS: 6-MONTH JOBS COMPLETED TREND & CSAT GRAPH */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Monthly Completed Jobs Bar Chart */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Completed Jobs Trend
                </h3>
                <p className="text-xs text-slate-500">
                  Consecutive monthly job volume progression
                </p>
              </div>
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                +50.8% Growth
              </Badge>
            </div>

            <div className="mt-8 flex h-52 items-end justify-between gap-3 sm:gap-6">
              {MONTHLY_TREND.map((item) => {
                const heightPct = Math.round((item.jobs / 200) * 100);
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

          {/* Customer Satisfaction (CSAT) Trend Chart */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Customer Satisfaction Index
                </h3>
                <p className="text-xs text-slate-500">
                  CSAT positive feedback score percentage
                </p>
              </div>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                98% Current
              </Badge>
            </div>

            <div className="mt-8 flex h-52 items-end justify-between gap-3 sm:gap-6">
              {MONTHLY_TREND.map((item) => {
                const heightPct = Math.round(((item.csat - 90) / 10) * 80 + 20);
                return (
                  <div
                    key={item.month}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <div className="pointer-events-none absolute -top-8 hidden rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow group-hover:block">
                      {item.csat}% CSAT
                    </div>

                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-xl bg-gradient-to-t from-emerald-500 to-teal-400 transition-all duration-300 group-hover:from-emerald-400 group-hover:to-teal-300 shadow-sm"
                    />

                    <span className="mt-2 text-xs font-semibold text-slate-600 dark:text-neutral-300">
                      {item.month}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {item.csat}%
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* TIPS & AI RECOMMENDATIONS */}
        <Card className="rounded-3xl border-indigo-200/70 bg-gradient-to-br from-indigo-50/50 to-white p-6 shadow-sm dark:border-indigo-500/20 dark:from-neutral-900 dark:to-neutral-900/50">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
              <FiZap className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Pro Growth Recommendations
              </h4>
              <p className="text-xs text-slate-600 dark:text-neutral-300">
                • Enable <strong>Evening Emergency Availability (8 PM - 10 PM)</strong> to unlock an estimated ₹4,500 extra weekly earnings.
              </p>
              <p className="text-xs text-slate-600 dark:text-neutral-300">
                • Your arrival punctuality in Sector 78 and Sector 50 is 100%. Maintaining this qualifies you for the annual Excellence Trophy.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </ProviderLayout>
  );
}
