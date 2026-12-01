// components/Admin/Verification/KycManagement.tsx
"use client";

import React, { useMemo, useState } from "react";
import AdminLayout from "../Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FiCheckCircle,
  FiRefreshCw,
  FiSearch,
  FiXCircle,
} from "react-icons/fi";
import { useAllProviders } from "@/hooks/ProviderHooks";
import { useUpdateProviderVerification } from "@/hooks/AdminHooks";
import type { ProviderProfileResponse } from "@/types/provider";

type QueueFilter = "ALL" | "PENDING" | "VERIFIED" | "REJECTED";

const FILTERS: QueueFilter[] = ["ALL", "PENDING", "VERIFIED", "REJECTED"];

function statusBadge(status: string) {
  switch (status) {
    case "VERIFIED":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300";
    case "REJECTED":
      return "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300";
    default:
      return "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";
  }
}


export default function KycManagement() {
  const providersQuery = useAllProviders();
  const verifyMutation = useUpdateProviderVerification();

  const [statusFilter, setStatusFilter] = useState<QueueFilter>("PENDING");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<"VERIFIED" | "REJECTED" | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const queue = useMemo(() => {
    const list = providersQuery.data ?? [];
    return list.filter((p) => {
      const matchStatus = statusFilter === "ALL" || p.verificationStatus === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        (p.phone ?? "").includes(q) ||
        p.id.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [providersQuery.data, statusFilter, search]);

  const selected: ProviderProfileResponse | null = useMemo(
    () =>
      queue.find((p) => p.id === selectedId) ??
      queue.find((p) => p.verificationStatus === "PENDING") ??
      queue[0] ??
      null,

    [queue, selectedId]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  const handleDecision = (decision: "VERIFIED" | "REJECTED") => {
    if (!selected) return;
    setActionError(null);
    verifyMutation.mutate(
      { profileId: selected.id, status: decision },
      {
        onSuccess: () => {
          setConfirmAction(null);
          showToast(
            decision === "VERIFIED"
              ? `Provider ${selected.firstName} ${selected.lastName} approved and activated.`
              : `Provider ${selected.firstName} ${selected.lastName} rejected.`
          );
        },
        onError: (error) => {
          const message =
            (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
            "Could not update verification status.";
          setActionError(message);
        },
      }
    );
  };


  return (
    <AdminLayout>
      <div className="space-y-6">
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-xl">
            <FiCheckCircle className="h-4 w-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                Provider Verification
              </Badge>
              <span className="text-xs text-slate-500">
                {queue.length} in current view
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Provider Verification & KYC Desk
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Approve or reject provider verification. Decisions update the live verification
              status on the provider profile.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((s) => (

              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === s
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-neutral-800 dark:border-white/10 dark:text-neutral-300"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, or profile ID..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
          />
        </div>

        {providersQuery.isLoading && (
          <div className="space-y-2" aria-label="Loading verification queue">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-neutral-800" />
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100 dark:bg-neutral-800" />

              </div>
            ))}
          </div>
        )}

        {providersQuery.isError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
            <p className="font-bold">Could not load the verification queue.</p>
            <p className="mt-1">Check that the backend is running.</p>
            <button
              onClick={() => providersQuery.refetch()}
              className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!providersQuery.isLoading && !providersQuery.isError && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: queue */}
            <div className="lg:col-span-5">
              <Card className="h-full border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5 mb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Verification Queue
                  </h3>
                  <Badge className="bg-rose-500 text-white text-[10px]">
                    {queue.length} In View
                  </Badge>
                </div>


                {queue.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    No providers match this filter. The queue is clear.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {queue.map((item) => {
                      const isSelected = selected?.id === item.id;
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSelectedId(item.id);
                            setConfirmAction(null);
                            setActionError(null);
                          }}
                          className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-50/70 shadow-xs dark:border-indigo-400 dark:bg-indigo-950/20"
                              : "border-slate-100 bg-slate-50/70 hover:border-slate-200 dark:border-white/5 dark:bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-xs">
                              {(item.firstName?.charAt(0) || "P").toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 dark:text-white text-xs">
                                  {item.firstName} {item.lastName}
                                </span>
                                <Badge className={`text-[9px] ${statusBadge(item.verificationStatus)}`}>

                                  {item.verificationStatus}
                                </Badge>
                              </div>
                              <p className="text-[11px] text-slate-500">{item.phone || "No phone on file"}</p>
                            </div>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[10px] text-slate-400 dark:border-white/5">
                            <span>
                              Joined:{" "}
                              {new Date(item.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                            <span className="font-mono">ID: {item.id.slice(0, 8)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>

            {/* Right: inspector */}
            <div className="lg:col-span-7">
              {selected ? (
                <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80 space-y-5">
                  <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-white/5">
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-400">

                        Profile #{selected.id.slice(0, 8)}
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                        {selected.firstName} {selected.lastName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selected.availability ? "Currently marked available" : "Currently marked unavailable"}
                      </p>
                    </div>
                    <Badge className={statusBadge(selected.verificationStatus)}>
                      {selected.verificationStatus}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                    <div>
                      <span className="text-[10px] text-slate-400">Phone</span>
                      <p className="font-mono font-bold text-slate-900 dark:text-white">{selected.phone || "—"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">User ID</span>
                      <p className="font-mono font-bold text-slate-900 dark:text-white truncate">
                        {selected.userId.slice(0, 8)}...
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-slate-400">Bio</span>
                      <p className="font-medium text-slate-900 dark:text-white">{selected.bio || "No bio provided."}</p>
                    </div>
                  </div>

                  {/* ✅ FIX: closed with </div> instead of stray )} */}

                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                    No documents have been uploaded by this provider yet. Await their upload or verify them manually.
                  </div>

                  {/* ✅ NEW: show API errors */}
                  {actionError && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-[11px] font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
                      {actionError}
                    </div>
                  )}

                  {confirmAction ? (
                    <div className="rounded-2xl border border-slate-200 p-4 text-xs dark:border-white/10">
                      <p className="font-bold text-slate-900 dark:text-white">
                        Confirm: mark as {confirmAction}?
                      </p>
                      <p className="mt-1 text-slate-500">
                        This updates the live verification status immediately.
                      </p>
                      <div className="mt-3 flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setConfirmAction(null)} className="h-8 text-xs">
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          disabled={verifyMutation.isPending}
                          onClick={() => handleDecision(confirmAction)}
                          className={`h-8 text-xs font-semibold text-white disabled:opacity-60 ${
                            confirmAction === "VERIFIED"
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-rose-600 hover:bg-rose-700"
                          }`}

                        >
                          {verifyMutation.isPending
                            ? "Saving..."
                            : `Confirm ${confirmAction === "VERIFIED" ? "Approval" : "Rejection"}`}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setConfirmAction("REJECTED");
                          setActionError(null);
                        }}
                        className="h-9 rounded-xl border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30"
                      >
                        <FiXCircle className="mr-1.5 h-3.5 w-3.5" />
                        Reject Application
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setConfirmAction("VERIFIED");
                          setActionError(null);
                        }}
                        className="h-9 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-700"
                      >
                        <FiCheckCircle className="mr-1.5 h-3.5 w-3.5" />
                        Approve & Activate Partner
                      </Button>

                    </div>
                  )}

                  <button
                    onClick={() => providersQuery.refetch()}
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                  >
                    <FiRefreshCw className="h-3 w-3" /> Refresh queue
                  </button>
                </Card>
              ) : (
                <div className="py-20 text-center text-slate-400">
                  Select an applicant from the queue to inspect the profile.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}