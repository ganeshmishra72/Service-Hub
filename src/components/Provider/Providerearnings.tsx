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

type TransactionStatus = "Pending" | "Processing" | "Paid" | "Failed";

interface Transaction {
  id: string;
  jobId: string;
  serviceTitle: string;
  customerName: string;
  date: string;
  amount: number;
  platformFee: number;
  netPayout: number;
  method: string;
  status: TransactionStatus;
}

const TRANSACTIONS: Transaction[] = [
  {
    id: "TXN-8841",
    jobId: "JOB-9102",
    serviceTitle: "Split AC Deep Cleaning & Copper Brazing",
    customerName: "Aarav Patel",
    date: "2026-10-06",
    amount: 3250,
    platformFee: 260,
    netPayout: 2990,
    method: "UPI (Google Pay)",
    status: "Paid",
  },
  {
    id: "TXN-8839",
    jobId: "JOB-9098",
    serviceTitle: "Concealed Pipe Hydrostatic Leak Detection",
    customerName: "Pooja Verma",
    date: "2026-10-05",
    amount: 1850,
    platformFee: 148,
    netPayout: 1702,
    method: "Debit Card",
    status: "Paid",
  },
  {
    id: "TXN-8822",
    jobId: "JOB-9081",
    serviceTitle: "Main MCB Tripping & Inverter Wiring Overhaul",
    customerName: "Vikram Malhotra",
    date: "2026-10-04",
    amount: 2200,
    platformFee: 176,
    netPayout: 2024,
    method: "Net Banking",
    status: "Processing",
  },
  {
    id: "TXN-8815",
    jobId: "JOB-9062",
    serviceTitle: "Bathroom Shower Diverter & Spindle Fitting",
    customerName: "Meenakshi Sundaram",
    date: "2026-10-02",
    amount: 1450,
    platformFee: 116,
    netPayout: 1334,
    method: "UPI (PhonePe)",
    status: "Paid",
  },
  {
    id: "TXN-8790",
    jobId: "JOB-9041",
    serviceTitle: "Kitchen Modular Cabinet Hinge & Soft-close Fix",
    customerName: "Ananya Deshmukh",
    date: "2026-09-28",
    amount: 1650,
    platformFee: 132,
    netPayout: 1518,
    method: "UPI (Paytm)",
    status: "Paid",
  },
  {
    id: "TXN-8761",
    jobId: "JOB-9033",
    serviceTitle: "Geyser Heating Element & Anode Replacement",
    customerName: "Rohan Khanna",
    date: "2026-09-25",
    amount: 2150,
    platformFee: 172,
    netPayout: 1978,
    method: "Credit Card",
    status: "Pending",
  },
  {
    id: "TXN-8720",
    jobId: "JOB-8995",
    serviceTitle: "Commercial Air Purifier Maintenance",
    customerName: "TechCorp Labs",
    date: "2026-09-20",
    amount: 3800,
    platformFee: 304,
    netPayout: 3496,
    method: "Bank Transfer",
    status: "Failed",
  },
];

interface DayEarning {
  day: string;
  amount: number;
  today?: boolean;
}

const WEEK: DayEarning[] = [
  { day: "Mon", amount: 1120 },
  { day: "Tue", amount: 1340 },
  { day: "Wed", amount: 980 },
  { day: "Thu", amount: 1230 },
  { day: "Fri", amount: 1900 },
  { day: "Sat", amount: 1850, today: true },
  { day: "Sun", amount: 0 },
];

const WEEK_TOTAL = WEEK.reduce((sum, entry) => sum + entry.amount, 0);
const WEEK_MAX = Math.max(...WEEK.map((entry) => entry.amount));

const formatINR = (value: number): string =>
  `₹${value.toLocaleString("en-IN")}`;

const STATUS_BADGE: Record<
  TransactionStatus,
  { label: string; bg: string; icon: IconType }
> = {
  Paid: {
    label: "Paid",
    bg: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    icon: FiCheckCircle,
  },
  Processing: {
    label: "Processing",
    bg: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
    icon: FiRefreshCw,
  },
  Pending: {
    label: "Pending",
    bg: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    icon: FiClock,
  },
  Failed: {
    label: "Failed",
    bg: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
    icon: FiXCircle,
  },
};

export default function ProviderEarnings() {
  // Stat values requested:
  const todaysEarnings = 1850;
  const weeklyEarnings = 8420;
  const monthlyEarnings = 32650;
  const totalEarnings = 248900;
  const pendingAmount = 2150;
  const [withdrawableAmount, setWithdrawableAmount] = useState<number>(28500);

  // Filters
  const [statusFilter, setStatusFilter] = useState<"All" | TransactionStatus>("All");
  const [dateFilter, setDateFilter] = useState<"all" | "this-month" | "last-month">("all");

  // Withdrawal Modal State
  const [withdrawModal, setWithdrawModal] = useState(false);
  const [withdrawInput, setWithdrawInput] = useState(withdrawableAmount.toString());
  const [withdrawMethod, setWithdrawMethod] = useState<"upi" | "bank">("upi");
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return TRANSACTIONS.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [statusFilter, dateFilter]);

  const handleWithdrawSubmit = () => {
    const amt = parseFloat(withdrawInput);
    if (!amt || amt <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (amt > withdrawableAmount) {
      toast.error("Amount exceeds your available withdrawable balance");
      return;
    }

    setIsProcessingWithdraw(true);
    setTimeout(() => {
      setWithdrawableAmount((prev) => prev - amt);
      setIsProcessingWithdraw(false);
      setWithdrawModal(false);
      toast.success(
        `Withdrawal of ${formatINR(
          amt
        )} initiated! Funds will credit your account within 2 hours.`
      );
    }, 1200);
  };

  const handleDownloadReceipt = (txn: Transaction) => {
    toast.success(`Transaction receipt for ${txn.id} downloaded!`);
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
            onClick={() => {
              setWithdrawInput(withdrawableAmount.toString());
              setWithdrawModal(true);
            }}
            size="sm"
            className="gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-md shadow-emerald-500/25 hover:from-emerald-700 hover:to-teal-700"
          >
            <FiCreditCard className="h-4 w-4" />
            Withdraw Funds ({formatINR(withdrawableAmount)})
          </Button>
        </div>

        {/* 6 Key Stat Cards: Today, Weekly, Monthly, Total, Pending, Withdrawable */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* Today's Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Today's Earnings
            </span>
            <p className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {formatINR(todaysEarnings)}
            </p>
            <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
              <FiArrowUpRight /> +12% vs y'day
            </span>
          </Card>

          {/* Weekly Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Weekly Earnings
            </span>
            <p className="text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
              {formatINR(weeklyEarnings)}
            </p>
            <span className="text-[11px] text-slate-400">Mon to Sun</span>
          </Card>

          {/* Monthly Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Monthly Earnings
            </span>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatINR(monthlyEarnings)}
            </p>
            <span className="text-[11px] text-emerald-600 flex items-center gap-0.5">
              <FiArrowUpRight /> +18% growth
            </span>
          </Card>

          {/* Total Earnings */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Total Earnings
            </span>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatINR(totalEarnings)}
            </p>
            <span className="text-[11px] text-slate-400">Lifetime revenue</span>
          </Card>

          {/* Pending Amount */}
          <Card className="gap-2 rounded-2xl border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Pending Amount
            </span>
            <p className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {formatINR(pendingAmount)}
            </p>
            <span className="text-[11px] text-amber-600">Settling in 24 hrs</span>
          </Card>

          {/* Withdrawable Amount */}
          <Card className="gap-2 rounded-2xl border-emerald-300/80 bg-emerald-50/40 p-4 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-950/20">
            <span className="text-xs font-medium text-emerald-900 dark:text-emerald-300">
              Withdrawable
            </span>
            <p className="text-2xl font-black tracking-tight text-emerald-700 dark:text-emerald-400">
              {formatINR(withdrawableAmount)}
            </p>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              Available immediately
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
                Total: {formatINR(WEEK_TOTAL)}
              </Badge>
            </div>

            <div className="mt-8 flex h-56 items-end gap-3 sm:gap-6">
              {WEEK.map((entry) => {
                const heightPercent = WEEK_MAX
                  ? Math.max((entry.amount / WEEK_MAX) * 100, 6)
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

          {/* Revenue Distribution by Service Category */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Revenue by Service
            </h3>
            <p className="text-xs text-slate-500">Monthly share</p>

            <div className="mt-6 space-y-4 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <span>AC Repair & Servicing</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    48% (₹15,670)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 dark:bg-neutral-800">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: "48%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold">
                  <span>Plumbing Leakage & Valves</span>
                  <span className="text-teal-600 dark:text-teal-400">
                    32% (₹10,450)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 dark:bg-neutral-800">
                  <div className="h-full rounded-full bg-teal-500" style={{ width: "32%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold">
                  <span>Electrical Wiring & MCBs</span>
                  <span className="text-amber-600 dark:text-amber-400">
                    15% (₹4,900)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 dark:bg-neutral-800">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: "15%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold">
                  <span>Appliance & Others</span>
                  <span className="text-slate-500">
                    5% (₹1,630)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 dark:bg-neutral-800">
                  <div className="h-full rounded-full bg-slate-400" style={{ width: "5%" }} />
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-3 text-[11px] text-slate-500 dark:bg-neutral-800/50">
              💡 AC service demand is up 40% due to seasonal heat. Keep slots open for higher earnings.
            </div>
          </Card>
        </div>

        {/* TRANSACTIONS & SETTLEMENTS LIST */}
        <Card className="gap-4 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Earnings History & Transaction List
              </h3>
              <p className="text-xs text-slate-500">
                Itemized payout records with platform fees and settlement status.
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="All">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Processing">Processing</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as any)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="all">All Dates</option>
                <option value="this-month">This Month</option>
                <option value="last-month">Last Month</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase dark:border-white/10">
                  <th className="py-3 font-semibold">Txn ID & Date</th>
                  <th className="py-3 font-semibold">Job & Customer</th>
                  <th className="py-3 font-semibold">Payment Mode</th>
                  <th className="py-3 text-right font-semibold">Job Total</th>
                  <th className="py-3 text-right font-semibold">Platform Fee</th>
                  <th className="py-3 text-right font-semibold">Net Payout</th>
                  <th className="py-3 text-center font-semibold">Status</th>
                  <th className="py-3 text-center font-semibold">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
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
                        <div className="text-[11px] text-slate-400">{t.date}</div>
                      </td>

                      <td className="py-3.5">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {t.serviceTitle}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          Customer: {t.customerName} ({t.jobId})
                        </div>
                      </td>

                      <td className="py-3.5 text-slate-600 dark:text-neutral-300">
                        {t.method}
                      </td>

                      <td className="py-3.5 text-right font-medium text-slate-600 dark:text-neutral-300">
                        ₹{t.amount.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 text-right text-rose-500 font-medium">
                        -₹{t.platformFee.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 text-right font-bold text-slate-900 dark:text-white">
                        ₹{t.netPayout.toLocaleString("en-IN")}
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
                          onClick={() => handleDownloadReceipt(t)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-neutral-800"
                          title="Download receipt"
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

        {/* WITHDRAWAL MODAL */}
        <AnimatePresence>
          {withdrawModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                      <FiCreditCard className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold">Withdraw Payout</h3>
                      <p className="text-xs text-slate-500">
                        Transfer to verified bank account or UPI
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setWithdrawModal(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div className="rounded-2xl bg-emerald-50/60 p-3.5 text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-200">
                    <div className="flex justify-between items-baseline">
                      <span className="font-semibold">Available for Payout:</span>
                      <span className="text-xl font-black">
                        {formatINR(withdrawableAmount)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Withdrawal Amount (₹)
                    </label>
                    <input
                      type="number"
                      max={withdrawableAmount}
                      value={withdrawInput}
                      onChange={(e) => setWithdrawInput(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-bold dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Select Destination
                    </label>
                    <div className="mt-2 space-y-2">
                      <label
                        className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition ${
                          withdrawMethod === "upi"
                            ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20"
                            : "border-slate-200 dark:border-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="method"
                            checked={withdrawMethod === "upi"}
                            onChange={() => setWithdrawMethod("upi")}
                          />
                          <div>
                            <p className="font-bold">UPI Instant Transfer</p>
                            <p className="text-[11px] text-slate-500">
                              servicehub.rahul@okhdfcbank
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-800 text-[10px]">
                          Instant
                        </Badge>
                      </label>

                      <label
                        className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition ${
                          withdrawMethod === "bank"
                            ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20"
                            : "border-slate-200 dark:border-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="method"
                            checked={withdrawMethod === "bank"}
                            onChange={() => setWithdrawMethod("bank")}
                          />
                          <div>
                            <p className="font-bold">HDFC Bank (A/C ••••9283)</p>
                            <p className="text-[11px] text-slate-500">
                              IFSC: HDFC0001429 • NEFT/IMPS
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-slate-100 text-slate-800 text-[10px]">
                          ~2 Hours
                        </Badge>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setWithdrawModal(false)}
                    variant="ghost"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleWithdrawSubmit}
                    disabled={isProcessingWithdraw}
                    size="sm"
                    className="bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
                  >
                    {isProcessingWithdraw ? "Initiating..." : "Confirm Payout"}
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </ProviderLayout>
  );
}