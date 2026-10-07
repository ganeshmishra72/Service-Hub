// components/Admin/Customers/CustomerDetailDrawer.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiEdit,
  FiMail,
  FiMapPin,
  FiMessageSquare,
  FiPhone,
  FiShield,
  FiStar,
  FiUser,
  FiUserX,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export interface CustomerData {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  totalBookings: number;
  totalSpent: number;
  rating: number;
  status: "ACTIVE" | "SUSPENDED" | "VIP_MEMBER" | "INACTIVE";
  joinedAt: string;
  lastBookingDate: string;
  lastBookingService: string;
}

interface CustomerDetailDrawerProps {
  customer: CustomerData | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (id: string, newStatus: CustomerData["status"]) => void;
}

export default function CustomerDetailDrawer({
  customer,
  isOpen,
  onClose,
  onStatusChange,
}: CustomerDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"bookings" | "payments" | "complaints" | "reviews">("bookings");
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(customer?.name || "");
  const [editPhone, setEditPhone] = useState(customer?.phone || "");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  if (!customer) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleSuspend = () => {
    const nextStatus = customer.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    onStatusChange?.(customer.id, nextStatus);
    showToast(`Customer status updated to ${nextStatus}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    showToast("Customer contact details updated.");
  };

  const mockCustomerBookings = [
    {
      id: "BK-8942",
      service: "AC Deep Clean & Jet Pump Service",
      date: "Today, 10:15 AM",
      provider: "Rahul Sharma",
      amount: 1850,
      status: "IN_PROGRESS",
    },
    {
      id: "BK-8714",
      service: "Master Bathroom Diverter Valve Replacement",
      date: "28 Sep 2026",
      provider: "Kiran Thakur",
      amount: 2450,
      status: "COMPLETED",
    },
    {
      id: "BK-8501",
      service: "Modular Kitchen RO Filter Servicing",
      date: "12 Aug 2026",
      provider: "Amit Pawar",
      amount: 1200,
      status: "COMPLETED",
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Customer details: ${customer.name}`}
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
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-base font-bold text-white shadow-md">
                    {customer.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        {customer.id}
                      </span>
                      <Badge
                        className={
                          customer.status === "VIP_MEMBER"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                            : customer.status === "SUSPENDED"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                        }
                      >
                        {customer.status}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {customer.name}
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
                {/* Stats Summary Bar */}
                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-[10px] text-slate-400">Total Orders</span>
                    <p className="font-bold text-slate-900 dark:text-white text-base">
                      {customer.totalBookings}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Total Spending</span>
                    <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                      ₹{customer.totalSpent.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Avg Rating Given</span>
                    <p className="font-bold text-slate-900 dark:text-white text-base">
                      ⭐ {customer.rating}
                    </p>
                  </div>
                </div>

                {/* Profile & Contact Details */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs">
                      Contact Information
                    </h4>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsEditing(!isEditing)}
                      className="h-7 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                    >
                      <FiEdit className="mr-1 h-3 w-3" />
                      {isEditing ? "Cancel" : "Edit Profile"}
                    </Button>
                  </div>

                  {isEditing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-3">
                      <div>
                        <label className="text-[10px] font-semibold text-slate-500">Name</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-neutral-800"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-500">Phone</label>
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-neutral-800"
                        />
                      </div>
                      <Button type="submit" size="sm" className="h-8 bg-indigo-600 text-xs text-white">
                        Save Changes
                      </Button>
                    </form>
                  ) : (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                        <FiPhone className="h-4 w-4 text-slate-400" />
                        <span className="font-semibold">{customer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                        <FiMail className="h-4 w-4 text-slate-400" />
                        <span>{customer.email}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-700 dark:text-neutral-300">
                        <FiMapPin className="h-4 w-4 flex-none text-slate-400 mt-0.5" />
                        <span>{customer.address} ({customer.city})</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation Tabs for Details */}
                <div className="flex border-b border-slate-200 dark:border-white/10">
                  {[
                    { id: "bookings", label: "Recent Bookings" },
                    { id: "payments", label: "Payment Ledger" },
                    { id: "complaints", label: "Complaints (0)" },
                    { id: "reviews", label: "Reviews Left (5)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-3 py-2 text-xs font-semibold transition border-b-2 ${
                        activeTab === tab.id
                          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                          : "border-transparent text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Bookings */}
                {activeTab === "bookings" && (
                  <div className="space-y-2.5">
                    {mockCustomerBookings.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex justify-between items-start font-semibold">
                          <div>
                            <span className="font-mono text-[10px] text-slate-400">#{b.id}</span>
                            <p className="text-slate-900 dark:text-white font-bold">{b.service}</p>
                          </div>
                          <Badge className="bg-indigo-50 text-indigo-700 text-[10px]">
                            {b.status}
                          </Badge>
                        </div>
                        <div className="mt-2 flex justify-between text-slate-500 text-[11px]">
                          <span>Tech: {b.provider} • {b.date}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">₹{b.amount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 2: Payments */}
                {activeTab === "payments" && (
                  <div className="space-y-2 text-xs">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>Primary Payment Method:</span>
                        <span className="font-mono">UPI (Google Pay / Paytm)</span>
                      </div>
                      <div className="mt-1 flex justify-between text-slate-500">
                        <span>Default Gateway:</span>
                        <span>Razorpay / HDFC UPI</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Complaints */}
                {activeTab === "complaints" && (
                  <div className="py-6 text-center text-slate-400 text-xs">
                    <FiCheckCircle className="mx-auto h-8 w-8 text-emerald-500 mb-1" />
                    <p>No active complaints recorded against or by this consumer.</p>
                  </div>
                )}

                {/* Tab 4: Reviews */}
                {activeTab === "reviews" && (
                  <div className="space-y-2 text-xs">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex justify-between font-semibold">
                        <span>Rated Rahul Sharma</span>
                        <span className="text-amber-500 font-bold">⭐⭐⭐⭐⭐ 5.0</span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-neutral-300">
                        &ldquo;Rahul arrived on time and fixed our split AC unit within 40 minutes. Clean work!&rdquo;
                      </p>
                    </div>
                  </div>
                )}

                {/* Admin Actions Bar */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-2">
                    Administrative Account Actions
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleToggleSuspend}
                      className={`h-8 rounded-xl text-xs font-semibold ${
                        customer.status === "SUSPENDED"
                          ? "border-emerald-300 text-emerald-600"
                          : "border-rose-300 text-rose-600"
                      }`}
                    >
                      <FiUserX className="mr-1 h-3.5 w-3.5" />
                      {customer.status === "SUSPENDED" ? "Re-Activate Customer" : "Suspend Account"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => alert(`Reset password email sent to ${customer.email}`)}
                      className="h-8 rounded-xl text-xs"
                    >
                      Send Password Reset Link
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
