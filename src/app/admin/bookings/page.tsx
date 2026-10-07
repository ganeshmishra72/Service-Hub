// app/admin/bookings/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { LIVE_BOOKINGS_DATA } from "@/lib/admin-mock-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiCalendar, FiEye, FiFilter, FiSearch } from "react-icons/fi";
import BookingDetailDrawer from "@/components/Admin/Modals/BookingDetailDrawer";
import { AdminBooking } from "@/types/admin";

export default function AdminBookingsPage() {
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = LIVE_BOOKINGS_DATA.filter(
    (b) =>
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                Work Orders
              </Badge>
              <span className="text-xs text-slate-500">Comprehensive Booking Ledger</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Booking Management
            </h1>
          </div>

          <div className="relative max-w-xs flex-1">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking ID, customer..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
            />
          </div>
        </div>

        <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Assigned Provider</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">#{b.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-neutral-200">{b.customerName}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-neutral-300">{b.providerName || "Auto-matching..."}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-neutral-300">{b.serviceName}</td>
                    <td className="py-3 px-4 text-slate-500">{b.location.area}, {b.location.city}</td>
                    <td className="py-3 px-4">
                      <Badge className="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                        {b.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      ₹{b.totalAmount}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedBooking(b);
                          setIsDrawerOpen(true);
                        }}
                        className="h-7 text-xs font-semibold"
                      >
                        <FiEye className="mr-1 h-3 w-3" />
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <BookingDetailDrawer
        booking={selectedBooking}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </AdminLayout>
  );
}
