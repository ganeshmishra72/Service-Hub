// components/Admin/LiveMonitor/LiveBookingMonitor.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FiActivity,
  FiMapPin,
  FiUser,
  FiClock,
  FiPhone,
  FiRefreshCw,
  FiNavigation,
  FiSearch,
  FiCheckCircle,
  FiTool,
  FiAlertCircle,
  FiEye,
  FiMaximize2,
  FiMinus,
  FiPlus,
  FiRadio,
  FiCompass,
  FiCornerUpRight,
  FiShield,
  FiMessageSquare,
} from "react-icons/fi";

export interface LiveBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  customerArea: string;
  customerCity: string;
  customerAddress: string;
  customerMapX: number; // percentage in map viewport
  customerMapY: number;
  providerName: string | null;
  providerPhone: string | null;
  providerSpecialty: string;
  providerInitials: string;
  providerCurrentLocation?: string;
  providerMapX: number;
  providerMapY: number;
  serviceName: string;
  category: string;
  status: "SEARCHING" | "ASSIGNED" | "ON_THE_WAY" | "ARRIVED" | "IN_PROGRESS" | "COMPLETED";
  scheduledTime: string;
  etaMinutes: number | null;
  distanceKm: number | null;
  totalAmount: number;
  priority: "normal" | "high" | "urgent";
  lastUpdated: string;
  gpsSpeedKmh?: number;
}

const LIVE_BOOKINGS_INITIAL: LiveBooking[] = [
  {
    id: "BK-8942",
    customerName: "Vikram Malhotra",
    customerPhone: "+91 98230 19482",
    customerArea: "Hinjewadi Phase 1",
    customerCity: "Pune",
    customerAddress: "Flat 402, Marvel Orchid, Hinjewadi Phase 1",
    customerMapX: 28,
    customerMapY: 35,
    providerName: "Rahul Sharma",
    providerPhone: "+91 98112 34567",
    providerSpecialty: "AC & Plumbing Specialist",
    providerInitials: "RS",
    providerCurrentLocation: "Customer Premises (Unit 402)",
    providerMapX: 28.5,
    providerMapY: 35.5,
    serviceName: "AC Deep Clean & Jet Pump Service",
    category: "AC & HVAC",
    status: "IN_PROGRESS",
    scheduledTime: "10:15 AM",
    etaMinutes: null,
    distanceKm: 0,
    totalAmount: 1850,
    priority: "high",
    lastUpdated: "30s ago",
    gpsSpeedKmh: 0,
  },
  {
    id: "BK-8941",
    customerName: "Ananya Deshmukh",
    customerPhone: "+91 97654 81920",
    customerArea: "Whitefield",
    customerCity: "Bengaluru",
    customerAddress: "Tower 4, Apt 1102, Prestige Shantiniketan",
    customerMapX: 74,
    customerMapY: 54,
    providerName: "Kiran Thakur",
    providerPhone: "+91 98765 43210",
    providerSpecialty: "HVAC Certified Technician",
    providerInitials: "KT",
    providerCurrentLocation: "ITPL Main Road near Hope Farm Jcn",
    providerMapX: 66,
    providerMapY: 48,
    serviceName: "Master Diverter Valve Replacement",
    category: "Plumbing",
    status: "ON_THE_WAY",
    scheduledTime: "11:30 AM",
    etaMinutes: 8,
    distanceKm: 2.4,
    totalAmount: 2450,
    priority: "normal",
    lastUpdated: "12s ago",
    gpsSpeedKmh: 34,
  },
  {
    id: "BK-8940",
    customerName: "Rohit Singhania",
    customerPhone: "+91 98201 55432",
    customerArea: "Andheri West",
    customerCity: "Mumbai",
    customerAddress: "B-204, Oberoi Springs, Andheri West",
    customerMapX: 20,
    customerMapY: 68,
    providerName: "Amit Pawar",
    providerPhone: "+91 99234 11876",
    providerSpecialty: "Electrical Wiring Specialist",
    providerInitials: "AP",
    providerCurrentLocation: "Building Gate Security Check",
    providerMapX: 20.8,
    providerMapY: 67.2,
    serviceName: "Main MCB Tripping & Short Fix",
    category: "Electrical",
    status: "ARRIVED",
    scheduledTime: "11:00 AM",
    etaMinutes: null,
    distanceKm: 0.1,
    totalAmount: 1299,
    priority: "normal",
    lastUpdated: "45s ago",
    gpsSpeedKmh: 0,
  },
  {
    id: "BK-8939",
    customerName: "Sneha Kulkarni",
    customerPhone: "+91 94220 99812",
    customerArea: "DLF Phase 2",
    customerCity: "Gurugram",
    customerAddress: "House 14B, DLF Phase 2, Sector 25",
    customerMapX: 54,
    customerMapY: 22,
    providerName: null,
    providerPhone: null,
    providerSpecialty: "",
    providerInitials: "",
    providerCurrentLocation: "Matching radius active (8 km search)",
    providerMapX: 54,
    providerMapY: 22,
    serviceName: "3 BHK Full Deep Cleaning",
    category: "Cleaning",
    status: "SEARCHING",
    scheduledTime: "12:00 PM",
    etaMinutes: null,
    distanceKm: null,
    totalAmount: 3299,
    priority: "urgent",
    lastUpdated: "5s ago",
    gpsSpeedKmh: 0,
  },
  {
    id: "BK-8938",
    customerName: "Pooja Verma",
    customerPhone: "+91 98109 23456",
    customerArea: "Charholi Budruk",
    customerCity: "Pune",
    customerAddress: "Flat 701, Pride World City",
    customerMapX: 36,
    customerMapY: 42,
    providerName: "Sunita Marathe",
    providerPhone: "+91 97665 12098",
    providerSpecialty: "Home Appliance Specialist",
    providerInitials: "SM",
    providerCurrentLocation: "Pune-Alandi Highway transit point",
    providerMapX: 48,
    providerMapY: 32,
    serviceName: "7-Stage RO Water Purifier Servicing",
    category: "RO & Water",
    status: "ASSIGNED",
    scheduledTime: "01:00 PM",
    etaMinutes: 24,
    distanceKm: 6.1,
    totalAmount: 950,
    priority: "normal",
    lastUpdated: "1m ago",
    gpsSpeedKmh: 42,
  },
  {
    id: "BK-8937",
    customerName: "Gaurav Sen",
    customerPhone: "+91 98860 12345",
    customerArea: "Bellandur",
    customerCity: "Bengaluru",
    customerAddress: "Villa 32, Adarsh Palm Retreat",
    customerMapX: 80,
    customerMapY: 62,
    providerName: "Mohammad Irfan",
    providerPhone: "+91 98450 98765",
    providerSpecialty: "Furniture Assembly Master",
    providerInitials: "MI",
    providerCurrentLocation: "Villa 32 Bedroom 2",
    providerMapX: 80.2,
    providerMapY: 62.1,
    serviceName: "King Bed & Wardrobe Assembly",
    category: "Carpentry",
    status: "IN_PROGRESS",
    scheduledTime: "08:30 AM",
    etaMinutes: null,
    distanceKm: 0,
    totalAmount: 1700,
    priority: "normal",
    lastUpdated: "2m ago",
    gpsSpeedKmh: 0,
  },
  {
    id: "BK-8935",
    customerName: "Kavita Rao",
    customerPhone: "+91 99001 87654",
    customerArea: "Baner",
    customerCity: "Pune",
    customerAddress: "Flat 3B, Silver Oak Residency",
    customerMapX: 24,
    customerMapY: 52,
    providerName: "Sunil Joshi",
    providerPhone: "+91 98220 54321",
    providerSpecialty: "Pest Control Specialist",
    providerInitials: "SJ",
    providerCurrentLocation: "Job Signed Off",
    providerMapX: 24,
    providerMapY: 52,
    serviceName: "Comprehensive Cockroach Treatment",
    category: "Pest Control",
    status: "COMPLETED",
    scheduledTime: "09:00 AM",
    etaMinutes: null,
    distanceKm: 0,
    totalAmount: 1450,
    priority: "normal",
    lastUpdated: "18m ago",
    gpsSpeedKmh: 0,
  },
  {
    id: "BK-8933",
    customerName: "Aditya Kumar",
    customerPhone: "+91 98182 44321",
    customerArea: "Powai",
    customerCity: "Mumbai",
    customerAddress: "Apt 502, Sky High Towers",
    customerMapX: 14,
    customerMapY: 76,
    providerName: "Priya Salvi",
    providerPhone: "+91 98200 11223",
    providerSpecialty: "Electrical & AC Repair",
    providerInitials: "PS",
    providerCurrentLocation: "Hiranandani Gardens Flyover",
    providerMapX: 10,
    providerMapY: 82,
    serviceName: "2 Ceiling Fans Installation",
    category: "Electrical",
    status: "ON_THE_WAY",
    scheduledTime: "01:30 PM",
    etaMinutes: 12,
    distanceKm: 3.8,
    totalAmount: 598,
    priority: "normal",
    lastUpdated: "20s ago",
    gpsSpeedKmh: 28,
  },
];

const STATUS_CONFIG = {
  SEARCHING: { label: "Searching", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300", pulse: true },
  ASSIGNED: { label: "Assigned", color: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300", pulse: false },
  ON_THE_WAY: { label: "On the Way", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300", pulse: false },
  ARRIVED: { label: "Arrived", color: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300", pulse: false },
  IN_PROGRESS: { label: "In Progress", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300", pulse: false },
  COMPLETED: { label: "Completed", color: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-neutral-400", pulse: false },
};

const STATUS_TABS = ["ALL", "ON_THE_WAY", "SEARCHING", "IN_PROGRESS", "ARRIVED", "COMPLETED"] as const;

export default function LiveBookingMonitor() {
  const [bookings, setBookings] = useState<LiveBooking[]>(LIVE_BOOKINGS_INITIAL);
  const [selectedId, setSelectedId] = useState<string>("BK-8941");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Auto-refresh countdown simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsAgo((s) => (s >= 29 ? 0 : s + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setSecondsAgo(0);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const selectedBooking = bookings.find((b) => b.id === selectedId) ?? bookings[0];

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    const matchSearch =
      !search ||
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (b.providerName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      b.customerArea.toLowerCase().includes(search.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    total: bookings.length,
    onWay: bookings.filter((b) => b.status === "ON_THE_WAY").length,
    searching: bookings.filter((b) => b.status === "SEARCHING").length,
    inProgress: bookings.filter((b) => b.status === "IN_PROGRESS").length,
    arrived: bookings.filter((b) => b.status === "ARRIVED").length,
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] flex-col gap-3">
      {/* Top Operations Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-2.5 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
            </span>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Live Dispatch & Booking Monitor
              </h1>
              <p className="text-[11px] text-slate-500">Real-time GPS telemetry & fleet movement</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 ml-3">
            <Badge className="bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-300 text-xs font-semibold">
              {counts.total} In-Flight
            </Badge>
            <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 text-xs font-semibold">
              <FiNavigation className="mr-1 h-3 w-3" /> {counts.onWay} En Route
            </Badge>
            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 text-xs font-semibold">
              <FiRadio className="mr-1 h-3 w-3 animate-pulse" /> {counts.searching} Unassigned
            </Badge>
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 text-xs font-semibold">
              <FiTool className="mr-1 h-3 w-3" /> {counts.inProgress} Working
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500 dark:border-white/10 dark:bg-neutral-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Telemetry heartbeat: {secondsAgo}s ago</span>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleRefresh}
            className="h-8 rounded-xl text-xs gap-1.5 font-semibold"
          >
            <FiRefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Main Desktop Split Layout */}
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* ========================================================================= */}
        {/* LEFT PANEL: ACTIVE BOOKING QUEUE (380px)                                 */}
        {/* ========================================================================= */}
        <div className="flex w-[390px] flex-none flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-xs dark:border-white/10 dark:bg-neutral-900/90">
          {/* Search & Tabs */}
          <div className="border-b border-slate-200/80 p-3 space-y-2 dark:border-white/10">
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking ID, customer, area..."
                className="h-8.5 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition whitespace-nowrap ${
                    statusFilter === tab
                      ? "bg-indigo-600 text-white shadow-2xs"
                      : "text-slate-500 hover:bg-slate-100 dark:text-neutral-400 dark:hover:bg-white/5"
                  }`}
                >
                  {tab === "ALL" ? "All" : tab.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Booking Cards Queue */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {filtered.map((b) => {
              const isSelected = b.id === selectedId;
              const cfg = STATUS_CONFIG[b.status];

              return (
                <motion.div
                  key={b.id}
                  layout
                  onClick={() => setSelectedId(b.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/70 shadow-md ring-2 ring-indigo-400/40 dark:border-indigo-500 dark:bg-indigo-500/10"
                      : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-white/5 dark:bg-neutral-800/60 dark:hover:border-white/15"
                  }`}
                >
                  {/* Row 1: ID, Priority, Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          b.priority === "urgent"
                            ? "bg-rose-500 animate-ping"
                            : b.priority === "high"
                            ? "bg-amber-500"
                            : "bg-indigo-500"
                        }`}
                      />
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        #{b.id}
                      </span>
                    </div>

                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.color} ${cfg.pulse ? "animate-pulse" : ""}`}>
                      {cfg.label}
                    </span>
                  </div>

                  {/* Row 2: Service Title */}
                  <p className="mt-1.5 truncate text-xs font-bold text-slate-800 dark:text-neutral-100">
                    {b.serviceName}
                  </p>

                  {/* Row 3: Customer & Area */}
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-neutral-400">
                    <span className="flex items-center gap-1 truncate max-w-[150px]">
                      <FiUser className="h-3 w-3 flex-none text-slate-400" />
                      {b.customerName}
                    </span>
                    <span className="flex items-center gap-1 truncate max-w-[170px]">
                      <FiMapPin className="h-3 w-3 flex-none text-slate-400" />
                      {b.customerArea}
                    </span>
                  </div>

                  {/* Row 4: Assigned Provider & ETA telemetry */}
                  <div className="mt-1.5 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[11px] dark:border-white/5">
                    {b.providerName ? (
                      <span className="flex items-center gap-1 text-slate-700 dark:text-neutral-300 font-medium">
                        <FiTool className="h-3 w-3 text-emerald-600" />
                        <span className="truncate max-w-[140px]">{b.providerName}</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold animate-pulse">
                        <FiSearch className="h-3 w-3" />
                        Finding provider...
                      </span>
                    )}

                    {b.etaMinutes !== null ? (
                      <span className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400">
                        <FiNavigation className="h-3 w-3" />
                        ETA {b.etaMinutes}m ({b.distanceKm} km)
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[10px]">{b.scheduledTime}</span>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {filtered.length === 0 && (
              <div className="py-12 text-center text-xs text-slate-400">
                <FiActivity className="mx-auto h-6 w-6 mb-2 opacity-50" />
                No live work orders matching filter
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="border-t border-slate-200/80 px-3.5 py-2 text-[10px] text-slate-400 dark:border-white/10 flex justify-between items-center">
            <span>Selecting row focuses map telemetry</span>
            <span className="font-mono font-semibold">{filtered.length} visible</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT PANEL: LARGE LIVE MAP & TELEMETRY TRACKER                          */}
        {/* ========================================================================= */}
        <div className="flex flex-1 flex-col gap-3 overflow-hidden">
          {/* Map Container */}
          <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-neutral-950 shadow-inner dark:border-white/10">
            {/* Visual Vector Grid Background */}
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.18) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
                transform: `scale(${zoomLevel})`,
                transformOrigin: "center center",
              }}
            />

            {/* Road Network SVGs */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
            >
              {/* Arterial Highways */}
              <polyline points="0,180 180,160 360,190 540,140 780,180 960,150 1200,170" stroke="rgba(148,163,184,0.18)" strokeWidth="6" fill="none" strokeLinecap="round" />
              <polyline points="0,380 220,340 440,360 680,310 920,350 1200,320" stroke="rgba(148,163,184,0.18)" strokeWidth="5" fill="none" strokeLinecap="round" />
              <polyline points="200,0 230,200 240,400 260,600" stroke="rgba(148,163,184,0.14)" strokeWidth="4" fill="none" strokeLinecap="round" />
              <polyline points="600,0 590,200 620,400 640,600" stroke="rgba(148,163,184,0.14)" strokeWidth="4" fill="none" strokeLinecap="round" />
              <polyline points="850,0 870,250 860,500 880,700" stroke="rgba(148,163,184,0.12)" strokeWidth="3" fill="none" strokeLinecap="round" />

              {/* Connecting Rings */}
              <circle cx="360" cy="190" r="45" stroke="rgba(148,163,184,0.12)" strokeWidth="2" fill="none" />
              <circle cx="680" cy="310" r="60" stroke="rgba(148,163,184,0.12)" strokeWidth="2" fill="none" />
            </svg>

            {/* ACTIVE ROUTE LINE for Selected Booking */}
            {selectedBooking.providerName && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full">
                <line
                  x1={`${selectedBooking.providerMapX}%`}
                  y1={`${selectedBooking.providerMapY}%`}
                  x2={`${selectedBooking.customerMapX}%`}
                  y2={`${selectedBooking.customerMapY}%`}
                  stroke="rgba(99,102,241,0.85)"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                {/* Mid-point vehicle marker along route */}
                <circle
                  cx={`${(selectedBooking.providerMapX + selectedBooking.customerMapX) / 2}%`}
                  cy={`${(selectedBooking.providerMapY + selectedBooking.customerMapY) / 2}%`}
                  r="7"
                  fill="#4f46e5"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </svg>
            )}

            {/* PROVIDER MARKERS with subtle movement animation */}
            {bookings
              .filter((b) => b.providerName)
              .map((b) => {
                const isSelected = b.id === selectedId;

                return (
                  <motion.div
                    key={`prov-${b.id}`}
                    onClick={() => setSelectedId(b.id)}
                    animate={
                      isSelected
                        ? {
                            x: [0, 2, -2, 0],
                            y: [0, -2, 2, 0],
                          }
                        : {}
                    }
                    transition={{
                      repeat: Infinity,
                      duration: 3,
                      ease: "easeInOut",
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                      isSelected ? "z-30 scale-125" : "z-10 scale-90 opacity-70 hover:opacity-100"
                    }`}
                    style={{ left: `${b.providerMapX}%`, top: `${b.providerMapY}%` }}
                    title={`Provider: ${b.providerName} (${b.providerSpecialty})`}
                  >
                    {isSelected && (
                      <div className="absolute inset-0 -m-3 animate-ping rounded-full bg-emerald-500/40" />
                    )}

                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-xl ${
                        isSelected
                          ? "border-emerald-300 bg-emerald-500 text-white shadow-emerald-500/50"
                          : "border-emerald-500/70 bg-emerald-700/80 text-white"
                      }`}
                    >
                      <FiTool className="h-3.5 w-3.5" />
                    </div>

                    {isSelected && (
                      <div className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg">
                        {b.providerName}
                        {b.gpsSpeedKmh ? ` · ${b.gpsSpeedKmh} km/h` : ""}
                      </div>
                    )}
                  </motion.div>
                );
              })}

            {/* CUSTOMER MARKERS */}
            {bookings.map((b) => {
              const isSelected = b.id === selectedId;

              return (
                <div
                  key={`cust-${b.id}`}
                  onClick={() => setSelectedId(b.id)}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                    isSelected ? "z-30 scale-125" : "z-10 scale-90 opacity-60 hover:opacity-100"
                  }`}
                  style={{ left: `${b.customerMapX}%`, top: `${b.customerMapY}%` }}
                  title={`Customer: ${b.customerName} (${b.customerArea})`}
                >
                  {isSelected && (
                    <div className="absolute inset-0 -m-3 animate-ping rounded-full bg-indigo-500/40" />
                  )}

                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-xl ${
                      isSelected
                        ? "border-indigo-300 bg-indigo-600 text-white shadow-indigo-500/50"
                        : "border-indigo-500/60 bg-indigo-800/80 text-white"
                    }`}
                  >
                    <FiMapPin className="h-3.5 w-3.5" />
                  </div>

                  {isSelected && (
                    <div className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg">
                      {b.customerArea}
                    </div>
                  )}
                </div>
              );
            })}

            {/* UNASSIGNED SEARCHING PULSE RADIUS */}
            {bookings
              .filter((b) => b.status === "SEARCHING")
              .map((b) => (
                <div
                  key={`search-pulse-${b.id}`}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-5"
                  style={{ left: `${b.customerMapX}%`, top: `${b.customerMapY}%` }}
                >
                  <div className="h-20 w-20 animate-ping rounded-full border-2 border-amber-400/50 bg-amber-500/10" />
                </div>
              ))}

            {/* Floating Map Controls */}
            <div className="absolute left-4 top-4 flex flex-col gap-1 rounded-xl bg-black/60 p-1.5 backdrop-blur-md border border-white/10">
              <button
                onClick={() => setZoomLevel((z) => Math.min(z + 0.15, 1.6))}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white hover:bg-white/10 transition"
                title="Zoom In"
              >
                <FiPlus className="h-3.5 w-3.5" />
              </button>
              <div className="h-px bg-white/15" />
              <button
                onClick={() => setZoomLevel((z) => Math.max(z - 0.15, 0.85))}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white hover:bg-white/10 transition"
                title="Zoom Out"
              >
                <FiMinus className="h-3.5 w-3.5" />
              </button>
              <div className="h-px bg-white/15" />
              <button
                onClick={() => setZoomLevel(1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white hover:bg-white/10 transition"
                title="Reset View"
              >
                <FiCompass className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Floating Map Legend */}
            <div className="absolute right-4 top-4 rounded-xl bg-black/65 p-3 backdrop-blur-md border border-white/10">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Map Legend</p>
              <div className="space-y-1.5 text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  <span>Customer Marker</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span>Technician Marker</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-0.5 w-5 border-t-2 border-dashed border-indigo-400" />
                  <span>Dispatched Route</span>
                </div>
              </div>
            </div>

            {/* Bottom Status Ribbon: SDK placeholder disclaimer */}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/60 px-4 py-2 text-[11px] text-slate-300 backdrop-blur-md border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  Map Canvas Simulation — Ready for Google Maps / Mapbox Vector Tiles SDK drop-in
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                Lat/Lng projection active · {selectedBooking.customerCity} Zone
              </span>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* PROVIDER TRACKING & TELEMETRY DETAIL CARD (Selected Booking)             */}
          {/* ========================================================================= */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedBooking.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/90"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* 1. Provider Tracking Telemetry Block */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {selectedBooking.providerName ? (
                    <>
                      <div className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-bold text-white shadow-md shadow-emerald-500/20">
                        {selectedBooking.providerInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            Assigned Provider
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${STATUS_CONFIG[selectedBooking.status].color}`}>
                            {STATUS_CONFIG[selectedBooking.status].label}
                          </span>
                        </div>
                        <h4 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {selectedBooking.providerName}
                        </h4>
                        <p className="truncate text-[11px] text-slate-500">
                          {selectedBooking.providerSpecialty} · {selectedBooking.providerPhone}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-600 dark:text-neutral-300 font-medium">
                          <FiCompass className="h-3 w-3 text-indigo-500" />
                          <span className="font-semibold text-slate-500">Current location:</span>{" "}
                          <span className="truncate">{selectedBooking.providerCurrentLocation}</span>
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 flex-none animate-pulse items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-500/20">
                        <FiRadio className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                          Dispatching Engine
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          Broadcasting to 8 nearby verified providers
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          SLA timeout: 4m 12s remaining before escalation
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Real-time Telemetry Metrics (Distance, ETA, Last Updated) */}
                <div className="flex items-center gap-3 border-y border-slate-100 py-2 lg:border-y-0 lg:border-x lg:px-4 lg:py-0 dark:border-white/5">
                  <div className="text-center px-2">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Distance</p>
                    <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {selectedBooking.distanceKm !== null ? `${selectedBooking.distanceKm} km` : "On Site"}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
                  <div className="text-center px-2">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">ETA</p>
                    <p className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {selectedBooking.etaMinutes !== null ? `${selectedBooking.etaMinutes} mins` : "Arrived"}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
                  <div className="text-center px-2">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Last Updated</p>
                    <p className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {selectedBooking.lastUpdated}
                    </p>
                  </div>
                </div>

                {/* 3. Customer & Quick Actions */}
                <div className="flex items-center justify-between gap-3 lg:justify-end">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Destination</p>
                    <p className="truncate text-xs font-bold text-slate-800 dark:text-neutral-200">
                      {selectedBooking.customerName}
                    </p>
                    <p className="truncate text-[10px] text-slate-400 max-w-[140px]">
                      {selectedBooking.customerArea}
                    </p>
                  </div>

                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs font-semibold"
                      onClick={() => alert(`Calling provider: ${selectedBooking.providerPhone || "Not assigned"}`)}
                    >
                      <FiPhone className="mr-1 h-3 w-3" /> Call
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      onClick={() => alert(`Opening full dispatch console for #${selectedBooking.id}`)}
                    >
                      <FiEye className="mr-1 h-3 w-3" /> Full Order
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
