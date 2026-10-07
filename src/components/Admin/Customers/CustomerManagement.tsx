// components/Admin/Customers/CustomerManagement.tsx
"use client";

import React, { useMemo, useState } from "react";
import AdminLayout from "../Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiDollarSign,
  FiDownload,
  FiEdit,
  FiEye,
  FiFilter,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUserCheck,
  FiUsers,
  FiUserX,
} from "react-icons/fi";
import CustomerDetailDrawer, { CustomerData } from "./CustomerDetailDrawer";

export const INITIAL_CUSTOMERS: CustomerData[] = [
  {
    id: "CUST-9821",
    name: "Vikram Malhotra",
    phone: "+91 98230 19482",
    email: "vikram.malhotra@gmail.com",
    city: "Pune",
    address: "Flat 402, Marvel Orchid, Hinjewadi Phase 1",
    totalBookings: 18,
    totalSpent: 28450,
    rating: 4.9,
    status: "ACTIVE",
    joinedAt: "14 Jan 2025",
    lastBookingDate: "Today",
    lastBookingService: "AC Deep Clean & Jet Pump Service",
  },
  {
    id: "CUST-9820",
    name: "Ananya Deshmukh",
    phone: "+91 97654 81920",
    email: "ananya.deshmukh@outlook.com",
    city: "Bengaluru",
    address: "Tower 4, Apt 1102, Prestige Shantiniketan, Whitefield",
    totalBookings: 12,
    totalSpent: 19800,
    rating: 5.0,
    status: "VIP_MEMBER",
    joinedAt: "08 Mar 2025",
    lastBookingDate: "Today",
    lastBookingService: "Bathroom Diverter Valve Replacement",
  },
  {
    id: "CUST-9819",
    name: "Rohit Singhania",
    phone: "+91 98201 55432",
    email: "rohit.singhania@yahoo.com",
    city: "Mumbai",
    address: "B-204, Oberoi Springs, Andheri West",
    totalBookings: 8,
    totalSpent: 11400,
    rating: 4.7,
    status: "ACTIVE",
    joinedAt: "22 Jun 2025",
    lastBookingDate: "Today",
    lastBookingService: "MCB Tripping Short Circuit Fix",
  },
  {
    id: "CUST-9818",
    name: "Sneha Kulkarni",
    phone: "+91 94220 99812",
    email: "sneha.kulkarni@gmail.com",
    city: "Gurugram",
    address: "House 14B, DLF Phase 2, Sector 25",
    totalBookings: 24,
    totalSpent: 42100,
    rating: 4.95,
    status: "VIP_MEMBER",
    joinedAt: "19 Nov 2024",
    lastBookingDate: "Today",
    lastBookingService: "3 BHK Full Deep Cleaning",
  },
  {
    id: "CUST-9817",
    name: "Pooja Verma",
    phone: "+91 98109 23456",
    email: "pooja.verma@gmail.com",
    city: "Pune",
    address: "Flat 701, Pride World City, Charholi",
    totalBookings: 6,
    totalSpent: 7850,
    rating: 4.8,
    status: "ACTIVE",
    joinedAt: "02 Feb 2026",
    lastBookingDate: "Today",
    lastBookingService: "RO Purifier Servicing",
  },
  {
    id: "CUST-9816",
    name: "Gaurav Sen",
    phone: "+91 98860 12345",
    email: "gaurav.sen@techcorp.in",
    city: "Bengaluru",
    address: "Villa 32, Adarsh Palm Retreat, Bellandur",
    totalBookings: 15,
    totalSpent: 31200,
    rating: 4.6,
    status: "ACTIVE",
    joinedAt: "11 Dec 2024",
    lastBookingDate: "Today",
    lastBookingService: "Furniture Bed Assembly",
  },
  {
    id: "CUST-9815",
    name: "Nitin Saxena",
    phone: "+91 98118 76543",
    email: "nitin.saxena@outlook.com",
    city: "Mumbai",
    address: "Apt 502, Sky High Towers, Powai",
    totalBookings: 2,
    totalSpent: 1200,
    rating: 4.2,
    status: "SUSPENDED",
    joinedAt: "15 Jul 2025",
    lastBookingDate: "Today",
    lastBookingService: "Ceiling Fan Installation",
  },
];

export default function CustomerManagement() {
  const [customers, setCustomers] = useState<CustomerData[]>(INITIAL_CUSTOMERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"spend" | "bookings" | "name" | "joined">("spend");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const handleStatusChange = (id: string, newStatus: CustomerData["status"]) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
    if (selectedCustomer && selectedCustomer.id === id) {
      setSelectedCustomer({ ...selectedCustomer, status: newStatus });
    }
  };

  const filteredAndSorted = useMemo(() => {
    return customers
      .filter((c) => {
        const matchStatus = statusFilter === "ALL" || c.status === statusFilter;
        const matchCity = cityFilter === "ALL" || c.city.toLowerCase() === cityFilter.toLowerCase();
        const matchSearch =
          !search.trim() ||
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search) ||
          c.id.toLowerCase().includes(search.toLowerCase());
        return matchStatus && matchCity && matchSearch;
      })
      .sort((a, b) => {
        if (sortBy === "spend") return b.totalSpent - a.totalSpent;
        if (sortBy === "bookings") return b.totalBookings - a.totalBookings;
        if (sortBy === "name") return a.name.localeCompare(b.name);
        return a.joinedAt.localeCompare(b.joinedAt);
      });
  }, [customers, search, statusFilter, cityFilter, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginated = filteredAndSorted.slice(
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
              <Badge className="bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300">
                Customer CRM
              </Badge>
              <span className="text-xs text-slate-500">
                {customers.length} Verified Customer Records
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Customer Management & Accounts
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Manage registered consumers, lifetime spending ledgers, booking histories, and account status.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => alert("Exporting customer database CSV...")}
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
                  placeholder="Search by customer name, email, phone, or ID..."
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
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="VIP_MEMBER">VIP Members</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="INACTIVE">Inactive</option>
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
                <option value="Gurugram">Gurugram</option>
              </select>
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="spend">Total Spend (High to Low)</option>
                <option value="bookings">Total Bookings</option>
                <option value="name">Customer Name</option>
                <option value="joined">Join Date</option>
              </select>
            </div>
          </div>
        </Card>

        {/* High Density Data Table */}
        <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4 text-center">Bookings</th>
                  <th className="py-3 px-4 text-right">Total Spend</th>
                  <th className="py-3 px-4">Last Booking</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      No customers match your filter query.
                    </td>
                  </tr>
                ) : (
                  paginated.map((c) => (
                    <tr
                      key={c.id}
                      className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      {/* Customer Profile */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-400">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {c.name}
                            </p>
                            <span className="font-mono text-[10px] text-slate-400">
                              {c.id} • {c.city}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4 text-slate-600 dark:text-neutral-300">
                        {c.email}
                      </td>

                      {/* Phone */}
                      <td className="py-3 px-4 font-mono text-slate-700 dark:text-neutral-300">
                        {c.phone}
                      </td>

                      {/* Bookings */}
                      <td className="py-3 px-4 text-center font-bold text-slate-900 dark:text-white">
                        {c.totalBookings}
                      </td>

                      {/* Spend */}
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{c.totalSpent.toLocaleString()}
                      </td>

                      {/* Last Booking */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-800 dark:text-neutral-200 truncate max-w-[140px]">
                          {c.lastBookingService}
                        </p>
                        <span className="text-[10px] text-slate-400">{c.lastBookingDate}</span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge
                          className={
                            c.status === "VIP_MEMBER"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                              : c.status === "SUSPENDED"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                              : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                          }
                        >
                          {c.status}
                        </Badge>
                      </td>

                      {/* Joined */}
                      <td className="py-3 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                        {c.joinedAt}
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
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStatusChange(c.id, c.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED")}
                            className={`h-7 px-2 text-xs ${
                              c.status === "SUSPENDED" ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {c.status === "SUSPENDED" ? "Activate" : "Suspend"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2 dark:border-white/5 text-xs text-slate-500">
            <span>
              Showing {(currentPage - 1) * pageSize + 1} to{" "}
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

      {/* Customer Detail Side Drawer */}
      <CustomerDetailDrawer
        customer={selectedCustomer}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStatusChange={handleStatusChange}
      />
    </AdminLayout>
  );
}
