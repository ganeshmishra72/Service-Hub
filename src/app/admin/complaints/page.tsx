// app/admin/complaints/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { RECENT_COMPLAINTS } from "@/lib/admin-mock-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiAlertTriangle, FiCheckCircle, FiDollarSign, FiMessageSquare, FiShield, FiUser } from "react-icons/fi";
import { AdminComplaint } from "@/types/admin";

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<AdminComplaint[]>(RECENT_COMPLAINTS);

  const handleResolve = (id: string) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "RESOLVED" } : c))
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                Partner & Consumer Escalations
              </Badge>
              <span className="text-xs text-slate-500">Tier 2 Support Desk</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Complaints & Dispute Mediation Center
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Review chargeback requests, unfair rating disputes, property damage reports, and pricing discrepancies.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {complaints.map((c) => (
            <Card
              key={c.id}
              className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    <FiAlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        #{c.id} (Job {c.bookingId})
                      </span>
                      <Badge className="bg-rose-100 text-rose-800 text-[10px]">
                        {c.priority}
                      </Badge>
                      <Badge
                        className={
                          c.status === "RESOLVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-700"
                        }
                      >
                        {c.status}
                      </Badge>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {c.description}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Customer: <strong className="text-slate-800 dark:text-neutral-200">{c.customerName}</strong> • Provider: <strong className="text-slate-800 dark:text-neutral-200">{c.providerName}</strong> • {c.reportedAt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  {c.disputedAmount && (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400">Disputed Sum</span>
                      <p className="font-mono text-base font-bold text-rose-600 dark:text-rose-400">
                        ₹{c.disputedAmount}
                      </p>
                    </div>
                  )}

                  {c.status !== "RESOLVED" && (
                    <Button
                      size="sm"
                      onClick={() => handleResolve(c.id)}
                      className="h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <FiCheckCircle className="mr-1.5 h-3.5 w-3.5" />
                      Approve & Settle
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
