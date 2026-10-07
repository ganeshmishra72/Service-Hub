// app/admin/audit-logs/page.tsx
"use client";

import React from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FiClock, FiFileText, FiList, FiLock, FiShield } from "react-icons/fi";

const MOCK_AUDIT_LOGS = [
  {
    id: "LOG-9821",
    actor: "Vikramaditya Rao",
    role: "Super Admin",
    action: "KYC Approval",
    target: "Provider Mahesh Deshmukh (KYC-891)",
    time: "10 mins ago",
    ip: "103.21.144.92",
    status: "SUCCESS",
  },
  {
    id: "LOG-9820",
    actor: "Priya Nair",
    role: "Support Lead",
    action: "Dispute Settled & Wallet Credit",
    target: "Dispute #CMP-401 (₹650 to BK-8919)",
    time: "24 mins ago",
    ip: "103.21.144.18",
    status: "SUCCESS",
  },
  {
    id: "LOG-9819",
    actor: "SYSTEM_DISPATCH_BOT",
    role: "Automated Worker",
    action: "FCM Surge Broadcast",
    target: "842 Providers in Hinjewadi Zone",
    time: "1 hour ago",
    ip: "10.0.4.12",
    status: "INFO",
  },
  {
    id: "LOG-9818",
    actor: "Vikramaditya Rao",
    role: "Super Admin",
    action: "Commission Rate Adjustment",
    target: "Global Platform Take Rate to 12.0%",
    time: "3 hours ago",
    ip: "103.21.144.92",
    status: "WARNING",
  },
];

export default function AdminAuditLogsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              Security & Compliance
            </Badge>
            <span className="text-xs text-slate-500">Immutable Administrator Event Log</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Audit Logs & Security Stream
          </h1>
        </div>

        <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                  <th className="py-3 px-4">Event ID</th>
                  <th className="py-3 px-4">Administrator</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Resource</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {MOCK_AUDIT_LOGS.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">{log.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-neutral-200">
                      {log.actor} <span className="font-normal text-slate-400">({log.role})</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-indigo-600 dark:text-indigo-400">{log.action}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-neutral-300">{log.target}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">{log.ip}</td>
                    <td className="py-3 px-4 text-slate-500">{log.time}</td>
                    <td className="py-3 px-4">
                      <Badge className="bg-emerald-50 text-emerald-700 text-[10px]">
                        {log.status}
                      </Badge>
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
