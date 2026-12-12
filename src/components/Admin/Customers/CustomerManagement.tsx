"use client";

import React, { useMemo, useState } from "react";
import AdminLayout from "../Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import {
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiEye,
  FiSearch,
  FiLoader,
  FiUser,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiSlash,
  FiCheck,
} from "react-icons/fi";
import CustomerDetailDrawer from "./CustomerDetailDrawer";
import { CustomerProfileResponseData, VerificationStatus } from "@/types/customer";
import { useAllCustomerProfiles } from "@/hooks/customerHooks";
import {
  useUpdateCustomerStatus,
  useUpdateCustomerVerification,
} from "@/hooks/AdminHooks";
import { extractAuthErrorMessage } from "@/lib/auth-errors";

export default function CustomerManagement() {
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"name" | "created">("name");

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Confirmation modal state
  const [confirmAction, setConfirmAction] = useState<{
    customer: CustomerProfileResponseData;
    type: "SUSPEND" | "ACTIVATE" | "VERIFY";
  } | null>(null);
  const [suspendReason, setSuspendReason] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // React Query Hook - Fetches ALL customer profiles (with enriched auth metadata)
  const { data: customerList = [], isLoading, isError } = useAllCustomerProfiles();
  const verifyMutation = useUpdateCustomerVerification();
  const statusMutation = useUpdateCustomerStatus();

  const selectedCustomer = useMemo(
    () => customerList.find((c) => c.id === selectedCustomerId) ?? null,
    [customerList, selectedCustomerId]
  );

  const filteredAndSorted = useMemo(() => {
    return customerList
      .filter((c) => {
        const matchVerification =
          verificationFilter === "ALL"
            ? true
            : verificationFilter === "SUSPENDED"
            ? c.isActive === false
            : (c.verificationStatus || "PENDING") === verificationFilter;

        const fullName = `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase();
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          fullName.includes(q) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.phone && c.phone.includes(search)) ||
          (c.bio && c.bio.toLowerCase().includes(q)) ||
          c.id.toLowerCase().includes(q);

        return matchVerification && matchSearch;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [customerList, search, verificationFilter, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;

  const handleExportCsv = () => {
    const header = "id,userId,firstName,lastName,email,phone,verificationStatus,isActive,createdAt";
    const rows = filteredAndSorted.map((c) =>
      [
        c.id,
        c.userId ?? "",
        c.firstName ?? "",
        c.lastName ?? "",
        c.email ?? "",
        c.phone ?? "",
        c.verificationStatus ?? "",
        c.isActive === false ? "SUSPENDED" : "ACTIVE",
        c.createdAt ?? "",
      ]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "customers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const paginated = filteredAndSorted.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const renderVerificationBadge = (status: VerificationStatus) => {
    switch (status) {
      case "VERIFIED":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 gap-1">
            <FiCheckCircle className="h-3 w-3" /> VERIFIED
          </Badge>
        );
      case "PENDING":
        return (
          <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 gap-1">
            <FiClock className="h-3 w-3" /> PENDING
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 gap-1">
            <FiXCircle className="h-3 w-3" /> REJECTED
          </Badge>
        );
      default:
        return (
          <Badge className="bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-400">
            PENDING
          </Badge>
        );
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    try {
      if (confirmAction.type === "VERIFY") {
        await verifyMutation.mutateAsync({
          customerId: confirmAction.customer.id,
          status: "VERIFIED",
        });
        toast.success(`${confirmAction.customer.firstName} marked verified.`);
      } else if (confirmAction.type === "SUSPEND") {
        await statusMutation.mutateAsync({
          customerId: confirmAction.customer.id,
          active: false,
          reason: suspendReason.trim() || "Suspended by administrator",
        });
        toast.success(`${confirmAction.customer.firstName}'s account has been suspended.`);
      } else {
        await statusMutation.mutateAsync({
          customerId: confirmAction.customer.id,
          active: true,
        });
        toast.success(`${confirmAction.customer.firstName}'s account has been reactivated.`);
      }
      setConfirmAction(null);
      setSuspendReason("");
    } catch (err) {
      toast.error(extractAuthErrorMessage(err, "Administrative action failed."));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                Customer CRM
              </Badge>
              <span className="text-xs text-slate-500">
                {customerList.length} Customer Profiles
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Customer Management & Accounts
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Inspect profiles, verify accounts, manage suspensions, and review orders, payments, and complaints.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCsv}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              <FiDownload className="mr-1.5 h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <Card className="p-4 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by name, email, phone, bio, or ID..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              {/* Verification / Account Status Filter */}
              <select
                value={verificationFilter}
                onChange={(e) => {
                  setVerificationFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All Customers</option>
                <option value="VERIFIED">Verified</option>
                <option value="PENDING">Pending Verification</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Suspended Accounts</option>
              </select>
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "name" | "created")}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="name">Customer Name</option>
                <option value="created">Recently Created</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Data Table */}
        <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-12 text-slate-500">
                <FiLoader className="mr-2 h-5 w-5 animate-spin" />
                <span>Loading customer profiles...</span>
              </div>
            ) : isError ? (
              <div className="py-8 text-center text-rose-500 font-semibold text-xs">
                Failed to load customer profile records from backend.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Account</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4">Joined At</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No customer profiles match your filters.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((c: CustomerProfileResponseData) => {
                      const suspended = c.isActive === false;
                      return (
                        <tr
                          key={c.id}
                          className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                        >
                          {/* Profile Image & Name */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              {c.profileImageUrl ? (
                                <img
                                  src={c.profileImageUrl}
                                  alt={`${c.firstName} ${c.lastName}`}
                                  className="h-8 w-8 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-400">
                                  {c.firstName ? c.firstName.charAt(0) : <FiUser />}
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">
                                  {c.firstName} {c.lastName}
                                </p>
                                <span className="text-[11px] text-slate-500 block truncate max-w-[180px]">
                                  {c.email || `ID: ${c.id.slice(0, 8)}`}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Phone */}
                          <td className="py-3 px-4 font-mono text-slate-700 dark:text-neutral-300">
                            {c.phone || "Not provided"}
                          </td>

                          {/* Account Status */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            {suspended ? (
                              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                                SUSPENDED
                              </Badge>
                            ) : (
                              <Badge className="bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-200">
                                ACTIVE
                              </Badge>
                            )}
                          </td>

                          {/* Verification Status */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            {renderVerificationBadge(c.verificationStatus)}
                          </td>

                          {/* Created At */}
                          <td className="py-3 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedCustomerId(c.id);
                                  setIsDrawerOpen(true);
                                }}
                                className="h-7 px-2.5 text-xs font-semibold"
                              >
                                <FiEye className="mr-1 h-3 w-3" />
                                View
                              </Button>
                              {c.verificationStatus !== "VERIFIED" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setConfirmAction({ customer: c, type: "VERIFY" })}
                                  className="h-7 px-2 text-xs font-semibold text-emerald-700 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300"
                                >
                                  <FiCheck className="mr-1 h-3 w-3" />
                                  Verify
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setConfirmAction({
                                    customer: c,
                                    type: suspended ? "ACTIVATE" : "SUSPEND",
                                  })
                                }
                                className={
                                  suspended
                                    ? "h-7 px-2 text-xs font-semibold text-indigo-700 border-indigo-200 hover:bg-indigo-50 dark:text-indigo-300"
                                    : "h-7 px-2 text-xs font-semibold text-rose-700 border-rose-200 hover:bg-rose-50 dark:text-rose-300"
                                }
                              >
                                <FiSlash className="mr-1 h-3 w-3" />
                                {suspended ? "Activate" : "Suspend"}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Bar */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2 dark:border-white/5 text-xs text-slate-500">
            <span>
              Showing {filteredAndSorted.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
              {Math.min(currentPage * pageSize, filteredAndSorted.length)} of{" "}
              {filteredAndSorted.length} customers
            </span>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="h-7 px-2 text-xs"
              >
                <FiChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <span className="font-semibold text-slate-700 dark:text-neutral-300">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="h-7 px-2 text-xs"
              >
                <FiChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {confirmAction.type === "VERIFY"
                ? `Verify ${confirmAction.customer.firstName}?`
                : confirmAction.type === "SUSPEND"
                ? `Suspend ${confirmAction.customer.firstName}?`
                : `Reactivate ${confirmAction.customer.firstName}?`}
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-neutral-400">
              {confirmAction.type === "VERIFY"
                ? "This updates the customer verification status to VERIFIED and records an audit entry."
                : confirmAction.type === "SUSPEND"
                ? "Suspending disables sign-in in Keycloak & Auth Service until reactivated."
                : "This restores customer sign-in access immediately."}
            </p>
            {confirmAction.type === "SUSPEND" && (
              <input
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Reason for suspension (optional)"
                className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-white/10 dark:bg-neutral-800"
              />
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setConfirmAction(null);
                  setSuspendReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmAction}
                disabled={verifyMutation.isPending || statusMutation.isPending}
                className={
                  confirmAction.type === "SUSPEND"
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }
              >
                {verifyMutation.isPending || statusMutation.isPending ? "Saving..." : "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Slide Drawer */}
      <CustomerDetailDrawer
        customer={selectedCustomer}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </AdminLayout>
  );
}
