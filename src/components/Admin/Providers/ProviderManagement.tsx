// components/Admin/Providers/ProviderManagement.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import AdminLayout from "../Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FiBriefcase,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiEye,
  FiFilter,
  FiPlus,
  FiSearch,
  FiShield,
  FiStar,
  FiTool,
  FiUserCheck,
  FiUserX,
} from "react-icons/fi";
import ProviderDetailDrawer, { AdminProviderRecord } from "./ProviderDetailDrawer";

export const INITIAL_ADMIN_PROVIDERS: AdminProviderRecord[] = [
  {
    id: "PRV-8941",
    name: "Rajesh Kumar",
    phone: "+91 98112 34567",
    email: "rajesh.kumar.ac@gmail.com",
    specialty: "AC & Appliance Expert",
    skills: ["AC Repair", "Gas Refill", "Split AC", "Window AC"],
    experience: 9,
    rating: 4.9,
    reviews: 312,
    jobs: 840,
    earningsTotal: 412000,
    walletBalance: 4850,
    status: "ONLINE",
    verification: "VERIFIED",
    city: "Pune",
    bankName: "HDFC Bank",
    accountNumber: "•••• 4912",
    upiId: "rajesh.kumar@okhdfcbank",
    joinedAt: "Jan 2024",
    completionRate: 98.4,
    onTimeRate: 96.2,
    acceptanceRate: 94.0,
  },
  {
    id: "PRV-8940",
    name: "Kiran Thakur",
    phone: "+91 98765 43210",
    email: "kiran.thakur.plumb@gmail.com",
    specialty: "HVAC Certified Technician",
    skills: ["HVAC", "Duct Cleaning", "Diverter Valve", "Bathroom Fittings"],
    experience: 7,
    rating: 4.92,
    reviews: 198,
    jobs: 620,
    earningsTotal: 345000,
    walletBalance: 2450,
    status: "BUSY",
    verification: "VERIFIED",
    city: "Bengaluru",
    bankName: "State Bank of India",
    accountNumber: "•••• 8910",
    upiId: "kiran.thakur@oksbi",
    joinedAt: "Apr 2024",
    completionRate: 99.1,
    onTimeRate: 97.5,
    acceptanceRate: 98.0,
  },
  {
    id: "PRV-8939",
    name: "Sunita Marathe",
    phone: "+91 97665 12098",
    email: "sunita.marathe@yahoo.com",
    specialty: "Home Appliance Specialist",
    skills: ["Washing Machine", "Refrigerator", "RO Service", "Microwave"],
    experience: 6,
    rating: 4.74,
    reviews: 154,
    jobs: 410,
    earningsTotal: 198000,
    walletBalance: 1200,
    status: "ONLINE",
    verification: "VERIFIED",
    city: "Pune",
    bankName: "ICICI Bank",
    accountNumber: "•••• 3321",
    upiId: "sunita.marathe@okicici",
    joinedAt: "Aug 2024",
    completionRate: 95.8,
    onTimeRate: 93.0,
    acceptanceRate: 91.2,
  },
  {
    id: "PRV-8938",
    name: "Amit Pawar",
    phone: "+91 99234 11876",
    email: "amit.pawar.electric@gmail.com",
    specialty: "Multi-Service Technician",
    skills: ["Electrical", "Plumbing", "MCB Short Fix", "Fan Repair"],
    experience: 11,
    rating: 4.8,
    reviews: 276,
    jobs: 720,
    earningsTotal: 388000,
    walletBalance: 3100,
    status: "BUSY",
    verification: "VERIFIED",
    city: "Mumbai",
    bankName: "Axis Bank",
    accountNumber: "•••• 7712",
    upiId: "amit.pawar@okaxis",
    joinedAt: "Nov 2023",
    completionRate: 97.0,
    onTimeRate: 95.4,
    acceptanceRate: 92.5,
  },
  {
    id: "PRV-8937",
    name: "Priya Salvi",
    phone: "+91 98200 11223",
    email: "priya.salvi@gmail.com",
    specialty: "Electrical & AC Repair",
    skills: ["Electrical Wiring", "AC Installation", "MCB", "Switch Repair"],
    experience: 4,
    rating: 4.6,
    reviews: 89,
    jobs: 130,
    earningsTotal: 64500,
    walletBalance: 850,
    status: "OFFLINE",
    verification: "PENDING_KYC",
    city: "Mumbai",
    bankName: "Bank of Baroda",
    accountNumber: "•••• 1948",
    upiId: "priya.salvi@okbob",
    joinedAt: "Jan 2026",
    completionRate: 92.0,
    onTimeRate: 89.0,
    acceptanceRate: 88.0,
  },
  {
    id: "PRV-8936",
    name: "Mahesh Deshmukh",
    phone: "+91 98224 88123",
    email: "mahesh.deshmukh@gmail.com",
    specialty: "Master Plumber & Pipe Specialist",
    skills: ["Plumbing", "Leakage Fix", "Diverter Valve", "Water Tank Clean"],
    experience: 9,
    rating: 4.88,
    reviews: 42,
    jobs: 94,
    earningsTotal: 52000,
    walletBalance: 1650,
    status: "ONLINE",
    verification: "UNDER_REVIEW",
    city: "Pune",
    bankName: "Kotak Mahindra",
    accountNumber: "•••• 6621",
    upiId: "mahesh.deshmukh@okkotak",
    joinedAt: "Feb 2026",
    completionRate: 96.5,
    onTimeRate: 94.0,
    acceptanceRate: 95.0,
  },
];

export default function ProviderManagement() {
  const [providers, setProviders] = useState<AdminProviderRecord[]>(INITIAL_ADMIN_PROVIDERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [selectedProvider, setSelectedProvider] = useState<AdminProviderRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const handleStatusChange = (id: string, newStatus: AdminProviderRecord["status"]) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );
    if (selectedProvider && selectedProvider.id === id) {
      setSelectedProvider({ ...selectedProvider, status: newStatus });
    }
  };

  const handleVerifyKyc = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, verification: "VERIFIED" } : p))
    );
    if (selectedProvider && selectedProvider.id === id) {
      setSelectedProvider({ ...selectedProvider, verification: "VERIFIED" });
    }
  };

  const filtered = useMemo(() => {
    return providers.filter((p) => {
      const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
      const matchVerif = verificationFilter === "ALL" || p.verification === verificationFilter;
      const matchCity = cityFilter === "ALL" || p.city.toLowerCase() === cityFilter.toLowerCase();
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.specialty.toLowerCase().includes(search.toLowerCase()) ||
        p.phone.includes(search) ||
        p.id.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchVerif && matchCity && matchSearch;
    });
  }, [providers, search, statusFilter, verificationFilter, cityFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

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
                2,180 Verified Active Technicians
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Provider Fleet Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Audit technician performance, verified trade specialties, live dispatch availability, and payout settings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/admin/verification">
              <Button size="sm" className="h-9 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700">
                <FiShield className="mr-1.5 h-3.5 w-3.5" />
                KYC Verification Queue (14)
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
                  placeholder="Search provider name, specialty, ID..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All Online Statuses</option>
                <option value="ONLINE">Online & Available</option>
                <option value="BUSY">Busy on Job</option>
                <option value="OFFLINE">Offline</option>
                <option value="SUSPENDED">Suspended</option>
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
                <option value="VERIFIED">KYC Verified</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="PENDING_KYC">Pending Documents</option>
              </select>

              {/* City Filter */}
              <select
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All Cities</option>
                <option value="Pune">Pune</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Data Table */}
        <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                  <th className="py-3 px-4">Provider</th>
                  <th className="py-3 px-4">Service Specialty</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4 text-center">Exp</th>
                  <th className="py-3 px-4 text-center">Jobs</th>
                  <th className="py-3 px-4 text-right">Total GMV</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">KYC</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      No technicians match your search.
                    </td>
                  </tr>
                ) : (
                  paginated.map((p) => (
                    <tr
                      key={p.id}
                      className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      {/* Provider Profile */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold">
                            {p.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {p.name}
                            </p>
                            <span className="font-mono text-[10px] text-slate-400">
                              {p.id} • {p.city}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Service Specialty */}
                      <td className="py-3 px-4 text-slate-700 dark:text-neutral-200 font-medium">
                        {p.specialty}
                      </td>

                      {/* Rating */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900 dark:text-white">⭐ {p.rating}</span>
                        <span className="text-[10px] text-slate-400 ml-1">({p.reviews})</span>
                      </td>

                      {/* Exp */}
                      <td className="py-3 px-4 text-center text-slate-700 dark:text-neutral-300">
                        {p.experience} yrs
                      </td>

                      {/* Jobs */}
                      <td className="py-3 px-4 text-center font-bold text-slate-900 dark:text-white">
                        {p.jobs}
                      </td>

                      {/* GMV */}
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        ₹{p.earningsTotal.toLocaleString()}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge
                          className={
                            p.status === "ONLINE"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                              : p.status === "BUSY"
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                              : "bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-neutral-400"
                          }
                        >
                          ● {p.status}
                        </Badge>
                      </td>

                      {/* Verification */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge
                          className={
                            p.verification === "VERIFIED"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          }
                        >
                          {p.verification}
                        </Badge>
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
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStatusChange(p.id, p.status === "SUSPENDED" ? "ONLINE" : "SUSPENDED")}
                            className={`h-7 px-2 text-xs ${
                              p.status === "SUSPENDED" ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {p.status === "SUSPENDED" ? "Activate" : "Suspend"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2 dark:border-white/5 text-xs text-slate-500">
            <span>
              Showing {(currentPage - 1) * pageSize + 1} to{" "}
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

      <ProviderDetailDrawer
        provider={selectedProvider}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStatusChange={handleStatusChange}
        onVerifyKyc={handleVerifyKyc}
      />
    </AdminLayout>
  );
}
