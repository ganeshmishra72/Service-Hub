// components/Admin/Alerts/AdminAlertsPanel.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiActivity,
  FiAlertCircle,
  FiAlertTriangle,
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiExternalLink,
  FiFilter,
  FiRefreshCw,
  FiServer,
  FiShield,
  FiTrash2,
  FiX,
  FiZap,
} from "react-icons/fi";
import { AdminAlertItem, AlertCategory, AlertSeverity } from "@/types/adminAlerts";
import { INITIAL_ADMIN_ALERTS } from "@/lib/admin-alerts-data";
import { useAdminAlerts, useResolveAlert, useDismissAlert } from "@/hooks/AdminAlertHooks";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AdminAlertsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminAlertsPanel({
  isOpen,
  onClose,
}: AdminAlertsPanelProps) {
  const { data: apiAlerts } = useAdminAlerts();
  const resolveMutation = useResolveAlert();
  const dismissMutation = useDismissAlert();

  const [alerts, setAlerts] = useState<AdminAlertItem[]>(INITIAL_ADMIN_ALERTS);

  React.useEffect(() => {
    if (apiAlerts && apiAlerts.length > 0) {
      setAlerts(apiAlerts);
    }
  }, [apiAlerts]);

  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [filterSeverity, setFilterSeverity] = useState<string>("ALL");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleResolveAlert = (id: string) => {
    resolveMutation.mutate(id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "RESOLVED" } : a))
    );
    showToast(`Alert #${id} marked as resolved!`);
  };

  const handleDismissAlert = (id: string) => {
    dismissMutation.mutate(id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    showToast(`Alert #${id} dismissed.`);
  };

  const handleRetryAction = (id: string) => {
    showToast(`Retrying gateway dispatch for Alert #${id}...`);
    setTimeout(() => {
      handleResolveAlert(id);
    }, 1000);
  };

  const handleMarkAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, status: "READ" })));
    showToast("All alerts marked as read.");
  };

  const filteredAlerts = alerts.filter((a) => {
    const matchCat =
      filterCategory === "ALL" ||
      (filterCategory === "KYC" && a.category === "KYC_PENDING") ||
      (filterCategory === "PAYMENTS" && (a.category === "PAYMENT_FAILED" || a.category === "REFUND_REQUEST")) ||
      (filterCategory === "DISPUTES" && (a.category === "CUSTOMER_COMPLAINT" || a.category === "PROVIDER_DISPUTE")) ||
      (filterCategory === "SYSTEM" && (a.category === "SYSTEM_WARNING" || a.category === "CANCELLATION_SPIKE"));
    const matchSev = filterSeverity === "ALL" || a.severity === filterSeverity;
    return matchCat && matchSev;
  });

  const getSeverityBadge = (sev: AlertSeverity) => {
    switch (sev) {
      case "CRITICAL":
        return "bg-rose-500 text-white font-bold animate-pulse";
      case "HIGH":
        return "bg-orange-500 text-white font-bold";
      case "MEDIUM":
        return "bg-amber-100 text-amber-900 font-semibold dark:bg-amber-500/20 dark:text-amber-300";
      case "WARNING":
        return "bg-yellow-100 text-yellow-900 font-semibold dark:bg-yellow-500/20 dark:text-yellow-300";
      default:
        return "bg-blue-100 text-blue-900 font-semibold dark:bg-blue-500/20 dark:text-blue-300";
    }
  };

  const getCategoryIcon = (cat: AlertCategory) => {
    switch (cat) {
      case "KYC_PENDING":
        return FiShield;
      case "PAYMENT_FAILED":
      case "REFUND_REQUEST":
        return FiCreditCard;
      case "CUSTOMER_COMPLAINT":
      case "PROVIDER_DISPUTE":
        return FiAlertTriangle;
      case "CANCELLATION_SPIKE":
        return FiZap;
      case "SYSTEM_WARNING":
        return FiServer;
      default:
        return FiBell;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin Alerts & Incident Center"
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

          {/* Drawer Panel */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="flex w-screen max-w-lg flex-col bg-white shadow-2xl dark:bg-neutral-900"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    <FiBell className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Admin Alerts Panel
                      </h3>
                      <Badge className="bg-rose-500 text-white text-[10px]">
                        {alerts.filter((a) => a.status === "UNREAD").length} Unread
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Real-time incidents, disputes, KYC SLA, and system anomalies
                    </p>
                  </div>
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  aria-label="Close alerts panel"
                  className="h-9 w-9 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-5 w-5" />
                </Button>
              </div>

              {/* Toast message */}
              {toastMsg && (
                <div className="bg-indigo-600 px-6 py-2 text-xs font-semibold text-white">
                  ✓ {toastMsg}
                </div>
              )}

              {/* Filter Chips */}
              <div className="flex flex-col gap-2 border-b border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-neutral-950/40">
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                  {[
                    { id: "ALL", label: "All Alerts" },
                    { id: "KYC", label: "KYC Queue" },
                    { id: "PAYMENTS", label: "Payments & Refunds" },
                    { id: "DISPUTES", label: "Complaints & Disputes" },
                    { id: "SYSTEM", label: "System & Spikes" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFilterCategory(tab.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
                        filterCategory === tab.id
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-neutral-800 dark:border-white/10 dark:text-neutral-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-400">Severity:</span>
                    {["ALL", "CRITICAL", "HIGH"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setFilterSeverity(s)}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          filterSeverity === s
                            ? "bg-slate-800 text-white dark:bg-white dark:text-slate-900"
                            : "text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Mark all read
                  </button>
                </div>
              </div>

              {/* Alert List */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
                {filteredAlerts.length === 0 ? (
                  <div className="py-16 text-center text-slate-400">
                    <FiCheckCircle className="mx-auto h-10 w-10 text-emerald-500 mb-2" />
                    <p className="font-semibold text-slate-800 dark:text-neutral-200">
                      Zero Active Incidents
                    </p>
                    <p className="text-xs">All alerts matching your filters have been resolved.</p>
                  </div>
                ) : (
                  filteredAlerts.map((alert) => {
                    const CategoryIcon = getCategoryIcon(alert.category);
                    const isResolved = alert.status === "RESOLVED";

                    return (
                      <div
                        key={alert.id}
                        className={`rounded-2xl border p-4 transition ${
                          isResolved
                            ? "border-slate-100 bg-slate-50/50 opacity-60 dark:border-white/5 dark:bg-white/[0.01]"
                            : alert.severity === "CRITICAL"
                            ? "border-rose-200 bg-rose-50/40 dark:border-rose-500/20 dark:bg-rose-950/15"
                            : alert.severity === "HIGH"
                            ? "border-orange-200 bg-orange-50/40 dark:border-orange-500/20 dark:bg-orange-950/15"
                            : "border-slate-200 bg-white dark:border-white/10 dark:bg-neutral-800/60"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge className={`text-[9px] ${getSeverityBadge(alert.severity)}`}>
                              {alert.severity}
                            </Badge>
                            <Badge variant="outline" className="text-[9px] font-mono font-bold">
                              {alert.category.replace("_", " ")}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <FiClock className="h-3 w-3" />
                            <span>{alert.timeAgo}</span>
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-start gap-3">
                          <div className="flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-neutral-300">
                            <CategoryIcon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                              {alert.title}
                            </h4>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed dark:text-neutral-300">
                              {alert.description}
                            </p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-white/5">
                          <div className="flex items-center gap-1.5">
                            {alert.actionRoute ? (
                              <Link
                                href={alert.actionRoute}
                                onClick={onClose}
                                className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-indigo-700"
                              >
                                <span>{alert.actionLabel}</span>
                                <FiExternalLink className="ml-1.5 h-3 w-3" />
                              </Link>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => handleRetryAction(alert.id)}
                                className="h-7 rounded-lg bg-indigo-600 px-3 text-[11px] font-semibold text-white hover:bg-indigo-700"
                              >
                                <FiRefreshCw className="mr-1 h-3 w-3" />
                                {alert.actionLabel}
                              </Button>
                            )}

                            {!isResolved && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleResolveAlert(alert.id)}
                                className="h-7 rounded-lg text-[11px] font-semibold"
                              >
                                <FiCheck className="mr-1 h-3 w-3" />
                                Resolve
                              </Button>
                            )}
                          </div>

                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDismissAlert(alert.id)}
                            aria-label="Dismiss alert"
                            className="h-7 w-7 text-slate-400 hover:text-rose-600"
                          >
                            <FiTrash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Bottom Footer */}
              <div className="border-t border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-950/50">
                <Button
                  onClick={onClose}
                  className="h-10 w-full rounded-xl bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  Close Alerts Center
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
