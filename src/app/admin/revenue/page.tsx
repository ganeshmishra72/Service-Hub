// app/admin/revenue/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiDollarSign, FiDownload, FiRefreshCw, FiTrendingUp } from "react-icons/fi";
import { REVENUE_TIMESERIES } from "@/lib/admin-mock-data";

export default function AdminRevenuePage() {
  const [range, setRange] = useState<"today" | "7d" | "30d" | "3m" | "1y">("7d");
  const data = REVENUE_TIMESERIES[range];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                Financial Audit
              </Badge>
              <span className="text-xs text-slate-500">Automated Daily IMPS Settlements</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Revenue & Marketplace GMV Ledger
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Complete breakdown of customer gross payments, refunds, taxes, and platform commission takes.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => alert("Downloading bank settlement CSV...")}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              <FiDownload className="mr-1.5 h-3.5 w-3.5" />
              Download GST & Bank Statement
            </Button>
          </div>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs text-slate-500">Total GMV Booked</span>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              ₹{data.reduce((acc, c) => acc + c.grossRevenue, 0).toLocaleString()}
            </p>
            <p className="mt-2 text-[10px] text-emerald-600">↑ 18.2% vs prior cycle</p>
          </Card>

          <Card className="p-5 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs text-slate-500">Net Platform Rake (12%)</span>
            <p className="mt-1 font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              ₹{data.reduce((acc, c) => acc + c.netRevenue, 0).toLocaleString()}
            </p>
            <p className="mt-2 text-[10px] text-slate-400">Exempt from spare parts cost</p>
          </Card>

          <Card className="p-5 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs text-slate-500">Provider Payout Pool</span>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              ₹{(data.reduce((acc, c) => acc + c.grossRevenue, 0) * 0.88).toLocaleString()}
            </p>
            <p className="mt-2 text-[10px] text-slate-400">Directly transferred via IMPS/UPI</p>
          </Card>

          <Card className="p-5 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-xs text-slate-500">Total Processed Refunds</span>
            <p className="mt-1 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400">
              ₹{data.reduce((acc, c) => acc + c.refunds, 0).toLocaleString()}
            </p>
            <p className="mt-2 text-[10px] text-slate-400">0.4% refund dispute rate</p>
          </Card>
        </div>

        {/* Time Series Table */}
        <Card className="p-6 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Periodic Settlement Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                  <th className="py-2.5 px-4">Cycle Date</th>
                  <th className="py-2.5 px-4">Period</th>
                  <th className="py-2.5 px-4 text-right">Gross GMV</th>
                  <th className="py-2.5 px-4 text-right">Net Commission (12%)</th>
                  <th className="py-2.5 px-4 text-right">Refunds</th>
                  <th className="py-2.5 px-4 text-right">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {data.map((row) => (
                  <tr key={row.date} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">{row.date}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-neutral-300">{row.label}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                      ₹{row.grossRevenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      ₹{row.netRevenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-rose-600 dark:text-rose-400">
                      ₹{row.refunds.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-700 dark:text-neutral-300">
                      {row.bookingsCount} orders
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
