// app/admin/live-bookings/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { LIVE_BOOKINGS_DATA } from "@/lib/admin-mock-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FiActivity,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiEye,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiSearch,
  FiTool,
  FiUser,
  FiUserCheck,
} from "react-icons/fi";
import BookingDetailDrawer from "@/components/Admin/Modals/BookingDetailDrawer";
import { AdminBooking } from "@/types/admin";

export default function LiveBookingsPage() {
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = LIVE_BOOKINGS_DATA.filter(
    (b) => statusFilter === "ALL" || b.status === statusFilter
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                Live Dispatch Feed
              </Badge>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Active Live Bookings Operations
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Track live en-route technicians, on-site service timers, and active customer requests.
            </p>
          </div>

          <div className="flex gap-2">
            {["ALL", "SEARCHING", "ON_THE_WAY", "ARRIVED", "IN_PROGRESS"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === s
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-neutral-800 dark:border-white/10 dark:text-neutral-300"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Live Grid of Active Booking Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((b) => (
            <Card
              key={b.id}
              className="border border-slate-200/80 bg-white/90 p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-slate-400">
                    #{b.id}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white truncate max-w-[200px]">
                    {b.serviceName}
                  </h3>
                </div>
                <Badge className="bg-indigo-100 text-indigo-700 text-[10px] dark:bg-indigo-500/20 dark:text-indigo-300">
                  {b.status}
                </Badge>
              </div>

              <div className="my-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{b.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Provider:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {b.providerName || "Auto-matching..."}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span className="text-slate-700 dark:text-neutral-300 truncate max-w-[150px]">
                    {b.location.area}, {b.location.city}
                  </span>
                </div>
                <div className="flex justify-between font-mono font-bold">
                  <span>Total Bill:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">₹{b.totalAmount}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/5">
                <span className="text-[10px] text-slate-400">{b.scheduledTime}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedBooking(b);
                    setIsDrawerOpen(true);
                  }}
                  className="h-8 rounded-lg text-xs font-semibold"
                >
                  <FiEye className="mr-1.5 h-3.5 w-3.5" />
                  Inspect & Override
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <BookingDetailDrawer
        booking={selectedBooking}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </AdminLayout>
  );
}
