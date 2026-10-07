// components/Admin/Providers/ProviderDetailDrawer.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAlertTriangle,
  FiBriefcase,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiFileText,
  FiMapPin,
  FiMessageSquare,
  FiPercent,
  FiPhone,
  FiShield,
  FiStar,
  FiTool,
  FiUser,
  FiUserX,
  FiX,
  FiZap,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export interface AdminProviderRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialty: string;
  skills: string[];
  experience: number;
  rating: number;
  reviews: number;
  jobs: number;
  earningsTotal: number;
  walletBalance: number;
  status: "ONLINE" | "BUSY" | "OFFLINE" | "SUSPENDED";
  verification: "VERIFIED" | "PENDING_KYC" | "UNDER_REVIEW" | "REJECTED";
  city: string;
  bankName: string;
  accountNumber: string;
  upiId: string;
  joinedAt: string;
  completionRate: number;
  onTimeRate: number;
  acceptanceRate: number;
}

interface ProviderDetailDrawerProps {
  provider: AdminProviderRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (id: string, newStatus: AdminProviderRecord["status"]) => void;
  onVerifyKyc?: (id: string) => void;
}

export default function ProviderDetailDrawer({
  provider,
  isOpen,
  onClose,
  onStatusChange,
  onVerifyKyc,
}: ProviderDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "jobs" | "earnings" | "performance" | "reviews" | "complaints"
  >("overview");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  if (!provider) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleSuspend = () => {
    const nextStatus = provider.status === "SUSPENDED" ? "ONLINE" : "SUSPENDED";
    onStatusChange?.(provider.id, nextStatus);
    showToast(`Provider status set to ${nextStatus}`);
  };

  const mockJobsHistory = [
    {
      id: "BK-8942",
      service: "AC Deep Clean & Jet Pump Service",
      customer: "Vikram Malhotra",
      date: "Today, 10:15 AM",
      amount: 1850,
      status: "IN_PROGRESS",
    },
    {
      id: "BK-8890",
      service: "Split AC Gas Leakage & Refill",
      customer: "Amit Patel",
      date: "Yesterday, 03:00 PM",
      amount: 2200,
      status: "COMPLETED",
    },
    {
      id: "BK-8842",
      service: "Window AC Jet Cleaning",
      customer: "Ritu Chawla",
      date: "04 Oct 2026",
      amount: 950,
      status: "COMPLETED",
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Provider details: ${provider.name}`}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Drawer Container */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="flex w-screen max-w-xl flex-col bg-white shadow-2xl dark:bg-neutral-900"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-md">
                    {provider.name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        {provider.id}
                      </span>
                      <Badge
                        className={
                          provider.verification === "VERIFIED"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                        }
                      >
                        {provider.verification}
                      </Badge>
                      <Badge
                        className={
                          provider.status === "ONLINE"
                            ? "bg-emerald-500 text-white"
                            : provider.status === "BUSY"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-300 text-slate-800 dark:bg-neutral-700 dark:text-neutral-200"
                        }
                      >
                        {provider.status}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {provider.name}
                    </h3>
                  </div>
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="h-9 w-9 rounded-xl"
                >
                  <FiX className="h-5 w-5" />
                </Button>
              </div>

              {toastMsg && (
                <div className="bg-emerald-600 px-6 py-2 text-xs font-semibold text-white">
                  ✓ {toastMsg}
                </div>
              )}

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs sm:text-sm">
                {/* Scorecard */}
                <div className="grid grid-cols-4 gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-[10px] text-slate-400">Rating</span>
                    <p className="font-bold text-slate-900 dark:text-white">⭐ {provider.rating}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Jobs Done</span>
                    <p className="font-bold text-slate-900 dark:text-white">{provider.jobs}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Total GMV</span>
                    <p className="font-mono font-bold text-emerald-600">₹{provider.earningsTotal.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Experience</span>
                    <p className="font-bold text-slate-900 dark:text-white">{provider.experience} yrs</p>
                  </div>
                </div>

                {/* Profile Information */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Primary Trade Specialty:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{provider.specialty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone & Email:</span>
                    <span className="font-semibold text-slate-700 dark:text-neutral-300">{provider.phone} • {provider.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Operating City:</span>
                    <span>{provider.city}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-white/5">
                    <span className="text-slate-400">Bank & UPI Account:</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-neutral-200">
                      {provider.bankName} (A/C {provider.accountNumber}) • {provider.upiId}
                    </span>
                  </div>
                </div>

                {/* Skills Chips */}
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-1.5">
                    Verified Skill Badges
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {provider.skills.map((s, idx) => (
                      <Badge key={idx} variant="outline" className="bg-slate-50 text-slate-700 dark:bg-neutral-800 dark:text-neutral-300">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Tabs */}
                <div className="no-scrollbar flex overflow-x-auto border-b border-slate-200 dark:border-white/10">
                  {[
                    { id: "overview", label: "Overview" },
                    { id: "performance", label: "Performance Score" },
                    { id: "jobs", label: "Job History" },
                    { id: "reviews", label: `Reviews (${provider.reviews})` },
                    { id: "complaints", label: "Disputes (0)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-3 py-2 text-xs font-semibold whitespace-nowrap transition border-b-2 ${
                        activeTab === tab.id
                          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                          : "border-transparent text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab: Performance */}
                {activeTab === "performance" && (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>Job Completion Rate:</span>
                        <span className="text-emerald-600 font-bold">{provider.completionRate}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-700">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${provider.completionRate}%` }} />
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>On-Time Arrival Rate:</span>
                        <span className="text-indigo-600 font-bold">{provider.onTimeRate}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-700">
                        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${provider.onTimeRate}%` }} />
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>Request Acceptance Rate:</span>
                        <span className="text-sky-600 font-bold">{provider.acceptanceRate}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-700">
                        <div className="h-full rounded-full bg-sky-500" style={{ width: `${provider.acceptanceRate}%` }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab: Jobs */}
                {activeTab === "jobs" && (
                  <div className="space-y-2.5">
                    {mockJobsHistory.map((j) => (
                      <div
                        key={j.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex justify-between items-start font-semibold">
                          <div>
                            <span className="font-mono text-[10px] text-slate-400">#{j.id}</span>
                            <p className="text-slate-900 dark:text-white font-bold">{j.service}</p>
                          </div>
                          <Badge className="bg-indigo-50 text-indigo-700 text-[10px]">
                            {j.status}
                          </Badge>
                        </div>
                        <div className="mt-2 flex justify-between text-slate-500 text-[11px]">
                          <span>Customer: {j.customer} • {j.date}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">₹{j.amount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab: Reviews */}
                {activeTab === "reviews" && (
                  <div className="space-y-2 text-xs">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>Vikram Malhotra</span>
                        <span className="text-amber-500 font-bold">⭐⭐⭐⭐⭐ 5.0</span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-neutral-300">
                        &ldquo;Extremely prompt technician. Wore shoe covers and fixed the AC condenser quickly.&rdquo;
                      </p>
                    </div>
                  </div>
                )}

                {/* Admin Actions Bar */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-2">
                    Partner Management Actions
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {provider.verification !== "VERIFIED" && (
                      <Button
                        size="sm"
                        onClick={() => {
                          onVerifyKyc?.(provider.id);
                          showToast("Partner KYC marked as Verified!");
                        }}
                        className="h-8 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
                      >
                        <FiShield className="mr-1 h-3.5 w-3.5" />
                        Verify KYC Now
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleToggleSuspend}
                      className={`h-8 rounded-xl text-xs font-semibold ${
                        provider.status === "SUSPENDED"
                          ? "border-emerald-300 text-emerald-600"
                          : "border-rose-300 text-rose-600"
                      }`}
                    >
                      <FiUserX className="mr-1 h-3.5 w-3.5" />
                      {provider.status === "SUSPENDED" ? "Re-Activate Provider" : "Suspend Account"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => alert(`Direct SMS sent to ${provider.phone}`)}
                      className="h-8 rounded-xl text-xs"
                    >
                      Send Direct SMS Alert
                    </Button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-950/50">
                <Button
                  onClick={onClose}
                  className="h-10 w-full rounded-xl bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  Close Drawer
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
