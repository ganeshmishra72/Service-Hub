"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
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
  FiShield,
  FiLoader,
  FiUser,
  FiCheckCircle,
  FiClock,
  FiXCircle,
} from "react-icons/fi";
import ProviderDetailDrawer from "./ProviderDetailDrawer";
 
import { ProviderProfileResponse, VerificationStatus } from "@/types/provider";
import { useAllProviders } from "@/hooks/ProviderHooks";

export default function ProviderManagement() {
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("ALL");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [selectedProvider, setSelectedProvider] = useState<ProviderProfileResponse | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // React Query Hook - Fetch all provider profiles from backend
  const { data: providerList = [], isLoading, isError } = useAllProviders();

  const filtered = useMemo(() => {
    return providerList.filter((p) => {
      const matchAvailability =
        availabilityFilter === "ALL" ||
        (availabilityFilter === "AVAILABLE" && p.availability) ||
        (availabilityFilter === "UNAVAILABLE" && !p.availability);

      const matchVerif =
        verificationFilter === "ALL" ||
        (p.verificationStatus || "UNVERIFIED") === verificationFilter;

      const fullName = `${p.firstName || ""} ${p.lastName || ""}`.toLowerCase();
      const matchSearch =
        !search.trim() ||
        fullName.includes(search.toLowerCase()) ||
        (p.phone && p.phone.includes(search)) ||
        (p.bio && p.bio.toLowerCase().includes(search.toLowerCase())) ||
        p.id.toLowerCase().includes(search.toLowerCase());

      return matchAvailability && matchVerif && matchSearch;
    });
  }, [providerList, search, availabilityFilter, verificationFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  const handleExportCsv = () => {
    const header = "id,userId,firstName,lastName,phone,verificationStatus,availability,createdAt";
    const rows = filtered.map((p) =>
      [p.id, p.userId ?? "", p.firstName ?? "", p.lastName ?? "", p.phone ?? "", p.verificationStatus ?? "", String(!!p.availability), p.createdAt ?? ""]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "providers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  const paginated = filtered.slice(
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
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                Partner Fleet Registry
              </Badge>
              <span className="text-xs text-slate-500">
                {providerList.length} Registered Technicians
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Provider Fleet Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Audit technician profiles, verification status, live availability, and offered services.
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
            <Link href="/admin/verification">
              <Button size="sm" className="h-9 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700">
                <FiShield className="mr-1.5 h-3.5 w-3.5" />
                KYC Queue
              </Button>
            </Link>
          </div>
        </div>

        {/* Filters Bar */}
        <Card className="p-4 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 max-w-3xl">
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
                  placeholder="Search provider name, phone, bio, ID..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              {/* Availability Filter */}
              <select
                value={availabilityFilter}
                onChange={(e) => {
                  setAvailabilityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All Availability Modes</option>
                <option value="AVAILABLE">Available</option>
                <option value="UNAVAILABLE">Unavailable</option>
              </select>

              {/* Verification Filter */}
              <select
                value={verificationFilter}
                onChange={(e) => {
                  setVerificationFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All KYC Statuses</option>
                <option value="VERIFIED">Verified</option>
                <option value="PENDING">Pending</option>
                <option value="UNVERIFIED">Unverified</option>
                <option value="REJECTED">Rejected</option>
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
                <span>Loading live provider registry...</span>
              </div>
            ) : isError ? (
              <div className="py-8 text-center text-rose-500 font-semibold text-xs">
                Failed to load provider records from backend service.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Bio</th>
                    <th className="py-3 px-4">Availability</th>
                    <th className="py-3 px-4">KYC Status</th>
                    <th className="py-3 px-4">Joined At</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No provider records match your criteria.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((p) => (
                      <tr
                        key={p.id}
                        className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      >
                        {/* Profile Image & Name */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            {p.profileImageUrl ? (
                              <img
                                src={p.profileImageUrl}
                                alt={`${p.firstName} ${p.lastName}`}
                                className="h-8 w-8 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold">
                                {p.firstName ? p.firstName.charAt(0) : <FiUser />}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {p.firstName} {p.lastName}
                              </p>
                              <span className="font-mono text-[10px] text-slate-400 block truncate max-w-[150px]">
                                ID: {p.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Phone */}
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-neutral-300">
                          {p.phone || "—"}
                        </td>

                        {/* Bio */}
                        <td className="py-3 px-4 text-slate-600 dark:text-neutral-300">
                          <span className="truncate max-w-[180px] block">
                            {p.bio || "No bio provided."}
                          </span>
                        </td>

                        {/* Availability */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge
                            className={
                              p.availability
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : "bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-neutral-400"
                            }
                          >
                            ● {p.availability ? "AVAILABLE" : "UNAVAILABLE"}
                          </Badge>
                        </td>

                        {/* Verification Status */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          {renderVerificationBadge(p.verificationStatus)}
                        </td>

                        {/* Created At */}
                        <td className="py-3 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedProvider(p);
                                setIsDrawerOpen(true);
                              }}
                              className="h-7 px-2.5 text-xs font-semibold"
                            >
                              <FiEye className="mr-1 h-3 w-3" />
                              Manage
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

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2 dark:border-white/5 text-xs text-slate-500">
            <span>
              Showing {filtered.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
              {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} providers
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

      {/* <ProviderDetailDrawer */}
      <ProviderDetailDrawer
        provider={selectedProvider}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </AdminLayout>
  );
}