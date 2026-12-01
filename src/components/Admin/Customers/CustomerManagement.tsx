"use client";

import React, { useMemo, useState } from "react";
import AdminLayout from "../Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
} from "react-icons/fi";
import CustomerDetailDrawer from "./CustomerDetailDrawer";
import { CustomerProfileResponseData, VerificationStatus } from "@/types/customer";
import { useAllCustomerProfiles } from "@/hooks/customerHooks";
 

export default function CustomerManagement() {
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"name" | "created">("name");

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfileResponseData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // React Query Hook - Fetches ALL customer profiles
  const { data: customerList = [], isLoading, isError } = useAllCustomerProfiles();

  const filteredAndSorted = useMemo(() => {
    return customerList
      .filter((c) => {
        const matchVerification =
          verificationFilter === "ALL" ||
          (c.verificationStatus || "UNVERIFIED") === verificationFilter;
        
        const fullName = `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase();
        const matchSearch =
          !search.trim() ||
          fullName.includes(search.toLowerCase()) ||
          (c.phone && c.phone.includes(search)) ||
          (c.bio && c.bio.toLowerCase().includes(search.toLowerCase())) ||
          c.id.toLowerCase().includes(search.toLowerCase());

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
    const header = "id,firstName,lastName,phone,verificationStatus,createdAt";
    const rows = filteredAndSorted.map((c) =>
      [c.id, c.firstName ?? "", c.lastName ?? "", c.phone ?? "", c.verificationStatus ?? "", c.createdAt ?? ""]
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
            UNVERIFIED
          </Badge>
        );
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
              Manage registered customer profiles, verification status, contact numbers, and bios.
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
                  placeholder="Search by name, phone, bio, or ID..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              {/* Verification Status Filter */}
              <select
                value={verificationFilter}
                onChange={(e) => {
                  setVerificationFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All Verification Statuses</option>
                <option value="VERIFIED">Verified</option>
                <option value="PENDING">Pending</option>
                <option value="UNVERIFIED">Unverified</option>
                <option value="REJECTED">Rejected</option>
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
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Bio</th>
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
                    paginated.map((c:any) => (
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
                              <span className="font-mono text-[10px] text-slate-400 block truncate max-w-[150px]">
                                Profile ID: {c.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Phone */}
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-neutral-300">
                          {c.phone || "—"}
                        </td>

                        {/* Bio */}
                        <td className="py-3 px-4 text-slate-600 dark:text-neutral-300">
                          <span className="truncate max-w-[180px] block">
                            {c.bio || "No bio provided."}
                          </span>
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
                                setSelectedCustomer(c);
                                setIsDrawerOpen(true);
                              }}
                              className="h-7 px-2.5 text-xs font-semibold"
                            >
                              <FiEye className="mr-1 h-3 w-3" />
                              View
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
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
                className="h-8 rounded-lg text-xs"
              >
                <FiChevronLeft className="mr-1 h-3 w-3" />
                Previous
              </Button>
              <span className="font-semibold text-slate-900 dark:text-white px-2">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="h-8 rounded-lg text-xs"
              >
                Next
                <FiChevronRight className="ml-1 h-3 w-3" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Customer Detail Drawer */}
      <CustomerDetailDrawer
        customer={selectedCustomer}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </AdminLayout>
  );
}
