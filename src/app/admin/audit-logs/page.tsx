// app/admin/audit-logs/page.tsx
"use client";

import React from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuditLogs } from "@/hooks/AuditLogHooks";

export default function AdminAuditLogsPage() {
  const { data: auditLogs, isLoading, isError, refetch } = useAuditLogs();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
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
            <p className="text-xs text-slate-500">Real-time administrator security event log backed by database persistence.</p>
          </div>
          <button
            onClick={() => refetch()}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh Stream
          </button>
        </div>

        {isLoading && (
          <div className="space-y-3" aria-label="Loading logs">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-slate-200 p-5 bg-white">
                <div className="h-4 w-1/4 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
            <p className="font-bold">Could not load audit log stream.</p>
            <button onClick={() => refetch()} className="mt-2 text-xs underline font-semibold">
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && (!auditLogs || auditLogs.length === 0) && (
          <Card className="border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            No audit logs recorded yet. Events will appear here as administrators perform actions.
          </Card>
        )}

        {!isLoading && !isError && auditLogs && auditLogs.length > 0 && (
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
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        {log.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800 dark:text-neutral-200">
                        {log.actor} <span className="font-normal text-slate-400">({log.role})</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-indigo-600 dark:text-indigo-400">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-neutral-300">{log.target}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                        {log.ipAddress || "127.0.0.1"}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString("en-IN") : "Just now"}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={
                            log.status === "SUCCESS"
                              ? "bg-emerald-50 text-emerald-700 text-[10px]"
                              : "bg-amber-50 text-amber-700 text-[10px]"
                          }
                        >
                          {log.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
