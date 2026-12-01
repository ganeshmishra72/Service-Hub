// components/provider/ProviderEarnings.tsx
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, type Variants } from "motion/react";
import {
  FiAlertCircle,
  FiArrowDownRight,
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiDownload,
  FiFilter,
  FiRefreshCw,
  FiSend,
  FiSun,
  FiTrendingUp,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ProviderLayout from "./Layout";
import toast from "react-hot-toast";
import { useProviderBookings, useProviderEarnings } from "@/hooks/BookingHooks";
import { useProviderVerifiedEarnings } from "@/hooks/PaymentHooks";
import { useServices } from "@/hooks/ServiceHook";

type TransactionStatus = "Recorded";

interface Transaction {
  id: string;
  jobId: string;
  serviceTitle: string;
  customerName: string;
  date: string;
  amount: number;
  status: TransactionStatus;
}

const formatINR = (value: number): string =>
  `₹${value.toLocaleString("en-IN")}`;

const STATUS_BADGE: Record<
  TransactionStatus,
  { label: string; bg: string; icon: IconType }
> = {
  Recorded: {
    label: "Recorded",
    bg: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
    icon: FiCheckCircle,
  },
};

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}


export default function ProviderEarnings() {
  const bookingsQuery = useProviderBookings();
  const earningsQuery = useProviderEarnings();
  const verifiedEarningsQuery = useProviderVerifiedEarnings();
  const servicesQuery = useServices();

  const serviceNameById = useMemo(() => {
    const map = new Map<string, string>();
    (Array.isArray(servicesQuery.data) ? servicesQuery.data : []).forEach((s) =>
      map.set(String(s.id), s.name)
    );
    return map;
  }, [servicesQuery.data]);

  // Only completed bookings produce recorded amounts. These are booking
  // prices, NOT verified payouts: no payment/payout backend exists.
  const completed = useMemo(
    () => (bookingsQuery.data ?? []).filter((b) => b.status === "COMPLETED"),
    [bookingsQuery.data]
  );
  const amountOf = (b: (typeof completed)[number]) => b.finalPrice ?? b.estimatedPrice ?? 0;

  const transactions: Transaction[] = useMemo(
    () =>
      [...completed]
        .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
        .map((b) => ({
          id: `TXN-${b.id.slice(0, 8).toUpperCase()}`,
          jobId: b.id.slice(0, 8).toUpperCase(),
          serviceTitle: serviceNameById.get(b.serviceId) ?? `Service ${b.serviceId.slice(0, 8)}`,
          customerName: `Customer ${b.customerId.slice(0, 8)}`,
          date: b.updatedAt,
          amount: amountOf(b),
          status: "Recorded" as const,
        })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [completed, serviceNameById]
  );

  // Prefer verified payment ledger net earnings (after 15% platform commission) when settled transactions exist
  const totalRecorded = useMemo(() => {
    if (verifiedEarningsQuery.data && verifiedEarningsQuery.data.transactionCount > 0) {
      return Number(verifiedEarningsQuery.data.totalNetEarnings);
    }
    return earningsQuery.data?.totalEarnings !== undefined
      ? Number(earningsQuery.data.totalEarnings) * 0.85
      : completed.reduce((sum, b) => sum + amountOf(b) * 0.85, 0);
  }, [completed, earningsQuery.data, verifiedEarningsQuery.data]);

  const daySums = useMemo(() => {
    const days: { day: string; amount: number; today: boolean; date: Date }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = startOfDay(new Date(now.getTime() - i * 86400000));
      days.push({
        day: d.toLocaleDateString("en-IN", { weekday: "short" }),
        amount: 0,
        today: i === 0,
        date: d,
      });
    }
    completed.forEach((b) => {
      const t = new Date(b.updatedAt).getTime();
      const slot = days.find(
        (d) => t >= d.date.getTime() && t < d.date.getTime() + 86400000
      );
      if (slot) slot.amount += amountOf(b);
    });
    return days;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed]);

  const weekTotal = daySums.reduce((s, d) => s + d.amount, 0);
  const weekMax = Math.max(...daySums.map((d) => d.amount), 0);

  const byService = useMemo(() => {
    const sums = new Map<string, number>();
    completed.forEach((b) => {
      const name = serviceNameById.get(b.serviceId) ?? "Other services";
      sums.set(name, (sums.get(name) ?? 0) + amountOf(b));
    });
    return [...sums.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, amount]) => ({
        name,
        amount,
        percent: totalRecorded > 0 ? Math.round((amount / totalRecorded) * 100) : 0,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed, serviceNameById, totalRecorded]);

  const now = new Date();
  const monthStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), 1)).getTime();
  const todayStart = startOfDay(now).getTime();
  const todaysEarnings = completed
    .filter((b) => new Date(b.updatedAt).getTime() >= todayStart)
    .reduce((s, b) => s + amountOf(b), 0);
  const monthlyEarnings = completed
    .filter((b) => new Date(b.updatedAt).getTime() >= monthStart)
    .reduce((s, b) => s + amountOf(b), 0);

  // Filters
  const [statusFilter, setStatusFilter] = useState<"All" | TransactionStatus>("All");
  const [dateFilter, setDateFilter] = useState<"all" | "this-month" | "last-month">("all");

  // Filter transactions (real date filter; status is always "Recorded")
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      const time = new Date(t.date).getTime();
      if (dateFilter === "this-month" && time < monthStart) return false;
      if (dateFilter === "last-month") {
        const lastMonthStart = startOfDay(new Date(now.getFullYear(), now.getMonth() - 1, 1)).getTime();
        if (time < lastMonthStart || time >= monthStart) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, statusFilter, dateFilter]);

  const handleDownloadReceipt = () => {
    toast.error("Receipts are unavailable: no payment records exist.");
  };

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6 lg:gap-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Earnings & Payouts
              </h1>
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                Wallet Active
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
              Track your revenue breakdown, daily balances, pending settlements, and withdraw directly to bank.
            </p>
          </div>

          <Button
            disabled
            title="Withdrawals unavailable: no payout backend exists"
            size="sm"
            className="gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white opacity-50"
          >
            <FiCreditCard className="h-4 w-4" />
            Withdraw Funds
          </Button>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          <p className="font-bold">Estimates only — no payouts</p>
          <p className="mt-1">
            Amounts below are sums of recorded prices on completed bookings, not verified
            payments or settlements. Withdrawals, platform fees, and receipts are unavailable
            because no payment/payout backend exists.
          </p>
        </div>

        {/* 6 Key Stat Cards (live completed-booking sums) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* Today's Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Today&apos;s Recorded
            </span>
            <p className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {formatINR(todaysEarnings)}
            </p>
            <span className="text-[11px] text-slate-400">Completed today</span>
          </Card>

          {/* Weekly Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Last 7 Days
            </span>
            <p className="text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
              {formatINR(weekTotal)}
            </p>
            <span className="text-[11px] text-slate-400">Recorded amounts</span>
          </Card>

          {/* Monthly Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              This Month
            </span>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatINR(monthlyEarnings)}
            </p>
            <span className="text-[11px] text-slate-400">Recorded amounts</span>
          </Card>

          {/* Total Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Total Recorded
            </span>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatINR(totalRecorded)}
            </p>
            <span className="text-[11px] text-slate-400">All completed jobs</span>
          </Card>

          {/* Pending Amount */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Pending Settlements
            </span>
            <p className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {formatINR(0)}
            </p>
            <span className="text-[11px] text-amber-600">No settlement backend</span>
          </Card>

          {/* Withdrawable Amount */}
          <Card className="gap-2 rounded-2xl border-emerald-300/80 bg-emerald-50/40 p-4 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-950/20">
            <span className="text-xs font-medium text-emerald-900 dark:text-emerald-300">
              Withdrawable
            </span>
            <p className="text-2xl font-black tracking-tight text-emerald-700 dark:text-emerald-400">
              {formatINR(0)}
            </p>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              No payout backend
            </span>
          </Card>
        </div>

        {/* Charts Section: Weekly Bar Chart & Category Breakdown */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Weekly Interactive Bar Chart */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm lg:col-span-2 dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Weekly Earnings Overview
                </h3>
                <p className="text-xs text-slate-500">
                  Daily revenue for current week (Mon – Sun)
                </p>
              </div>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Total: {formatINR(weekTotal)}
              </Badge>
            </div>

            <div className="mt-8 flex h-56 items-end gap-3 sm:gap-6">
              {daySums.map((entry) => {
                const heightPercent = weekMax
                  ? Math.max((entry.amount / weekMax) * 100, 6)
                  : 6;
                return (
                  <div
                    key={entry.day}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    {/* Hover tooltip */}
                    <div className="pointer-events-none absolute -top-8 hidden rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white shadow group-hover:block dark:bg-white dark:text-slate-900">
                      {formatINR(entry.amount)}
                    </div>

                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-2xl transition-all duration-300 group-hover:opacity-90 ${
                        entry.today
                          ? "bg-gradient-to-t from-indigo-600 to-violet-500 shadow-md shadow-indigo-500/30"
                          : "bg-slate-200 dark:bg-neutral-800"
                      }`}
                    />

                    <span className="mt-2 text-xs font-semibold text-slate-500 dark:text-neutral-400">
                      {entry.day}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {entry.amount > 0 ? `₹${entry.amount}` : "-"}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Recorded Amounts by Service (live) */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recorded Amounts by Service
            </h3>
            <p className="text-xs text-slate-500">Completed-job share</p>

            <div className="mt-6 space-y-4 text-xs">
              {byService.length === 0 && (
                <p className="text-slate-400">No completed jobs yet.</p>
              )}
              {byService.map((item, i) => (
                <div key={item.name}>
                  <div className="flex justify-between font-semibold">
                    <span>{item.name}</span>
                    <span className="text-indigo-600 dark:text-indigo-400">
                      {item.percent}% ({formatINR(item.amount)})
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 dark:bg-neutral-800">
                    <div
                      className={`h-full rounded-full ${["bg-indigo-600", "bg-teal-500", "bg-amber-500", "bg-slate-400"][i % 4]}`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* TRANSACTIONS & SETTLEMENTS LIST (completed-booking records) */}
        <Card className="gap-4 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Completed Jobs & Recorded Amounts
              </h3>
              <p className="text-xs text-slate-500">
                Completed bookings with recorded prices. Not payouts or settlements.
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "All" | TransactionStatus)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="All">All Statuses</option>
                <option value="Recorded">Recorded</option>
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as "all" | "this-month" | "last-month")}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="all">All Dates</option>
                <option value="this-month">This Month</option>
                <option value="last-month">Last Month</option>
              </select>
            </div>
          </div>

          {bookingsQuery.isLoading && (
            <p className="py-8 text-center text-xs text-slate-400">Loading earnings records...</p>
          )}
          {bookingsQuery.isError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
              Could not load earnings records.
              <button onClick={() => bookingsQuery.refetch()} className="ml-2 font-bold underline">Retry</button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase dark:border-white/10">
                  <th className="py-3 font-semibold">Txn ID & Date</th>
                  <th className="py-3 font-semibold">Job & Customer</th>
                  <th className="py-3 text-right font-semibold">Recorded Amount</th>
                  <th className="py-3 text-center font-semibold">Status</th>
                  <th className="py-3 text-center font-semibold">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {!bookingsQuery.isLoading && filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No completed jobs in this period yet.
                    </td>
                  </tr>
                )}
                {filteredTransactions.map((t) => {
                  const badge = STATUS_BADGE[t.status];
                  const Icon = badge.icon;
                  return (
                    <tr
                      key={t.id}
                      className="transition hover:bg-slate-50/50 dark:hover:bg-neutral-800/30"
                    >
                      <td className="py-3.5">
                        <span className="font-mono font-bold text-slate-800 dark:text-neutral-200">
                          {t.id}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </div>
                      </td>

                      <td className="py-3.5">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {t.serviceTitle}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          Customer: {t.customerName} ({t.jobId})
                        </div>
                      </td>

                      <td className="py-3.5 text-right font-bold text-slate-900 dark:text-white">
                        ₹{t.amount.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.bg}`}
                        >
                          <Icon className="h-3 w-3" />
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3.5 text-center">
                        <button
                          onClick={handleDownloadReceipt}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-neutral-800"
                          title="Receipts unavailable"
                        >
                          <FiDownload className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </ProviderLayout>
  );
}