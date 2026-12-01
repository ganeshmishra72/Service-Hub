// app/admin/complaints/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiAlertTriangle, FiCheckCircle, FiEye, FiEyeOff } from "react-icons/fi";
import toast from "react-hot-toast";
import {
  useHideReview,
  usePublishReview,
  useResolveReviewReport,
  useReviewReports,
} from "@/hooks/AdminHooks";
import type { ReportStatus } from "@/service/AdminService";

const FILTERS: ReportStatus[] = ["PENDING", "REVIEWED", "DISMISSED", "ACTION_TAKEN"];

function errorMessage(error: unknown, fallback: string): string {
  const axiosError = error as { response?: { data?: { message?: string } } };
  return axiosError?.response?.data?.message || fallback;
}

export default function AdminComplaintsPage() {
  const [statusFilter, setStatusFilter] = useState<ReportStatus>("PENDING");
  const reportsQuery = useReviewReports(statusFilter);
  const hideMutation = useHideReview();
  const publishMutation = usePublishReview();
  const resolveMutation = useResolveReviewReport();

  const reports = reportsQuery.data?.content ?? [];
  const busy =
    hideMutation.isPending || publishMutation.isPending || resolveMutation.isPending;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                Review Reports
              </Badge>
              <span className="text-xs text-slate-500">Tier 2 Support Desk</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Complaints & Dispute Mediation Center
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Review reported reviews, hide or republish them, and resolve reports. Changes apply
              to live review data immediately.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === s
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-neutral-800 dark:border-white/10 dark:text-neutral-300"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {reportsQuery.isLoading && (
          <div className="space-y-3" aria-label="Loading reports">
            {[0, 1].map((i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-slate-200 p-5 dark:border-white/10">
                <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-neutral-800" />
                <div className="mt-2 h-3 w-2/3 rounded bg-slate-100 dark:bg-neutral-800" />
              </div>
            ))}
          </div>
        )}

        {reportsQuery.isError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
            <p className="font-bold">Could not load review reports.</p>
            <button onClick={() => reportsQuery.refetch()} className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white">
              Try again
            </button>
          </div>
        )}

        {!reportsQuery.isLoading && !reportsQuery.isError && reports.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500 dark:border-white/10">
            No {statusFilter.toLowerCase()} reports. The moderation queue is clear.
          </div>
        )}

        <div className="space-y-4">
          {reports.map((r) => (
            <Card
              key={r.id}
              className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    <FiAlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        #{r.id.slice(0, 8)} (Review {r.reviewId.slice(0, 8)})
                      </span>
                      <Badge className="bg-rose-100 text-rose-800 text-[10px]">
                        {r.status}
                      </Badge>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {r.reason}
                    </h3>
                    {r.description && (
                      <p className="mt-1 text-xs text-slate-500">{r.description}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      Reported {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      hideMutation.mutate(r.reviewId, {
                        onSuccess: () => toast.success("Review hidden"),
                        onError: (e) => toast.error(errorMessage(e, "Could not hide review")),
                      })
                    }
                    className="h-9 rounded-xl text-xs font-semibold disabled:opacity-50"
                  >
                    <FiEyeOff className="mr-1.5 h-3.5 w-3.5" />
                    Hide review
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      publishMutation.mutate(r.reviewId, {
                        onSuccess: () => toast.success("Review published"),
                        onError: (e) => toast.error(errorMessage(e, "Could not publish review")),
                      })
                    }
                    className="h-9 rounded-xl text-xs font-semibold disabled:opacity-50"
                  >
                    <FiEye className="mr-1.5 h-3.5 w-3.5" />
                    Publish
                  </Button>
                  {r.status === "PENDING" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          resolveMutation.mutate(
                            { id: r.id, status: "DISMISSED" },
                            {
                              onSuccess: () => toast.success("Report dismissed"),
                              onError: (e) => toast.error(errorMessage(e, "Could not dismiss report")),
                            }
                          )
                        }
                        className="h-9 rounded-xl text-xs font-semibold disabled:opacity-50"
                      >
                        Dismiss
                      </Button>
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          resolveMutation.mutate(
                            { id: r.id, status: "ACTION_TAKEN" },
                            {
                              onSuccess: () => toast.success("Report resolved with action"),
                              onError: (e) => toast.error(errorMessage(e, "Could not resolve report")),
                            }
                          )
                        }
                        className="h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <FiCheckCircle className="mr-1.5 h-3.5 w-3.5" />
                        Action taken
                      </Button>
                    </>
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
