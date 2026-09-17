"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FiBell,
  FiChevronDown,
  FiSearch,
  FiTool,
  FiZap,
  FiWind,
  FiGrid,
  FiHome,
  FiCalendar,
  FiMessageCircle,
  FiUser,
  FiAlertTriangle,
  FiChevronRight,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import { GiBroom, GiHammerNails } from "react-icons/gi";
import { TbCarFan1 } from "react-icons/tb";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Layout from "./Layout";

// ==================================================
// TYPES
// ==================================================

type ServiceStatus = "completed" | "cancelled";

interface Category {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface PopularService {
  id: string;
  name: string;
  priceFrom: string;
  icon: React.ReactNode;
}

interface RecentService {
  id: string;
  name: string;
  date: string;
  status: ServiceStatus;
}

interface HomeDashboardProps {
  userName?: string;
  profileImage?: string;
  location?: string;
  notificationCount?: number;
}

// ==================================================
// MOCK DATA
// ==================================================

const CATEGORIES: Category[] = [
  { id: "plumbing", label: "Plumbing", icon: <FiTool className="h-5 w-5" /> },
  { id: "electrical", label: "Electrical", icon: <FiZap className="h-5 w-5" /> },
  { id: "ac-repair", label: "AC Repair", icon: <FiWind className="h-5 w-5" /> },
  { id: "cleaning", label: "Cleaning", icon: <GiBroom className="h-5 w-5" /> },
  { id: "carpentry", label: "Carpentry", icon: <GiHammerNails className="h-5 w-5" /> },
  { id: "view-all", label: "View All", icon: <FiGrid className="h-5 w-5" /> },
];

const POPULAR_SERVICES: PopularService[] = [
  { id: "ac-service", name: "AC Service", priceFrom: "₹499", icon: <FiWind className="h-6 w-6" /> },
  { id: "fan-repair", name: "Fan Repair", priceFrom: "₹199", icon: <TbCarFan1 className="h-6 w-6" /> },
  { id: "plumbing", name: "Plumbing", priceFrom: "₹149", icon: <FiTool className="h-6 w-6" /> },
  { id: "home-cleaning", name: "Home Cleaning", priceFrom: "₹349", icon: <GiBroom className="h-6 w-6" /> },
];

const RECENT_SERVICES: RecentService[] = [
  { id: "r1", name: "AC Repair", date: "10 Sep", status: "completed" },
  { id: "r2", name: "Plumbing", date: "04 Sep", status: "completed" },
  { id: "r3", name: "Electrical", date: "29 Aug", status: "cancelled" },
];

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: FiHome },
  { id: "bookings", label: "Bookings", icon: FiCalendar },
  { id: "messages", label: "Messages", icon: FiMessageCircle },
  { id: "notifications", label: "Notifications", icon: FiBell },
  { id: "profile", label: "Profile", icon: FiUser },
] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: i * 0.05, ease: "easeOut" as const },
  }),
};

function statusStyle(status: ServiceStatus) {
  return status === "completed"
    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
    : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400";
}

// ==================================================
// MAIN COMPONENT
// ==================================================

export default function HomeDashboard({
  userName = "Rahul",
  profileImage = "",
  location = "Pune, Maharashtra",
  notificationCount = 3,
}: HomeDashboardProps) {
  const [activeNav, setActiveNav] = useState<string>("home");
  const [query, setQuery] = useState("");

  return (
    <Layout>
      <div className="mx-auto w-full max-w-7xl bg-white pb-24 dark:bg-neutral-950 lg:pb-10">
      {/* ================= HEADER ================= */}
      <motion.header
        initial="hidden"
        animate="show"
        custom={0}
        variants={fadeUp}
        className="sticky top-0 z-10 border-b border-neutral-100 bg-white/95 px-4 pb-4 pt-5 backdrop-blur sm:px-6 lg:static lg:border-none lg:bg-transparent lg:px-0 lg:pb-0 lg:backdrop-blur-none dark:border-neutral-900 dark:bg-neutral-950/95 lg:dark:bg-transparent"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border border-neutral-200 lg:h-12 lg:w-12 dark:border-neutral-800">
              <AvatarImage src={profileImage} alt={userName} />
              <AvatarFallback className="bg-[#FBF3DE] text-sm font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                {userName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs text-neutral-500 lg:text-sm dark:text-neutral-400">Welcome back</p>
              <p className="text-base font-semibold text-neutral-900 lg:text-2xl dark:text-neutral-50">
                Hi, {userName}!
              </p>
            </div>
          </div>

          {/* Notification bell — hidden on desktop; Navbar already shows it there */}
          <button
            aria-label="Notifications"
            className="relative flex h-10 w-10 flex-none items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 lg:hidden dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            <FiBell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-[#B8860B] dark:bg-[#E3B341]" />
            )}
          </button>
        </div>

        {/* Location + Search */}
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
          <Link href={"/location"}  className="flex items-center gap-1.5 self-start rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-800 lg:self-auto dark:border-neutral-800 dark:text-neutral-200">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
              <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
                <path
                  d="M12 22s7-6.1 7-12a7 7 0 10-14 0c0 5.9 7 12 7 12z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle cx="12" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            {location}
            <FiChevronDown className="h-4 w-4 text-neutral-400" />
          </Link>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-left text-sm text-neutral-500 transition focus-within:border-[#E3C56A] lg:max-w-xl dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
          >
            <FiSearch className="h-4 w-4 flex-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What service do you need?"
              className="w-full bg-transparent text-neutral-800 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-400"
            />
            <button
              type="submit"
              className="hidden flex-none rounded-lg bg-[#B8860B] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[#9C7209] lg:block dark:bg-[#E3B341] dark:text-neutral-900 dark:hover:bg-[#d1a437]"
            >
              Search
            </button>
          </form>
        </div>
      </motion.header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="px-4 py-6 sm:px-6 lg:px-0 lg:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left / main column */}
          <div className="space-y-7 lg:col-span-2 lg:space-y-8">
            {/* Categories */}
            <motion.section initial="hidden" animate="show" custom={1} variants={fadeUp}>
              <h2 className="mb-3 text-sm font-semibold text-neutral-900 lg:text-base dark:text-neutral-100">
                Categories
              </h2>
              <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    className="flex flex-col items-center gap-2 rounded-xl border border-neutral-100 bg-white py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[#E3C56A] hover:shadow dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                      {cat.icon}
                    </span>
                    <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.section>

            {/* Popular Services */}
            <motion.section initial="hidden" animate="show" custom={2} variants={fadeUp}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-900 lg:text-base dark:text-neutral-100">
                  Popular Services
                </h2>
                <Link
                  href="#"
                  className="flex items-center text-xs font-medium text-[#96730B] lg:text-sm dark:text-[#E3B341]"
                >
                  See all <FiChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible">
                {POPULAR_SERVICES.map((service) => (
                  <button
                    key={service.id}
                    className="flex w-32 flex-none flex-col items-start gap-3 rounded-xl border border-neutral-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#E3C56A] hover:shadow lg:w-auto dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                      {service.icon}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {service.name}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        From {service.priceFrom}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.section>
          </div>

          {/* Right / sidebar column */}
          <div className="space-y-7 lg:space-y-8">
            {/* Emergency Service */}
            <motion.section initial="hidden" animate="show" custom={3} variants={fadeUp}>
              <button className="flex w-full items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-left transition hover:border-rose-300 dark:border-rose-500/20 dark:bg-rose-500/10">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                    <FiAlertTriangle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                      Get Emergency Help
                    </p>
                    <p className="text-xs text-rose-600/80 dark:text-rose-400/70">
                      Priority response within 30 minutes
                    </p>
                  </div>
                </div>
                <FiChevronRight className="h-4 w-4 flex-none text-rose-500" />
              </button>
            </motion.section>

            {/* Recent Services */}
            <motion.section initial="hidden" animate="show" custom={4} variants={fadeUp}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-900 lg:text-base dark:text-neutral-100">
                  Recent Services
                </h2>
                <Link
                  href="#"
                  className="flex items-center text-xs font-medium text-[#96730B] lg:text-sm dark:text-[#E3B341]"
                >
                  See all <FiChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-100 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
                {RECENT_SERVICES.map((service) => (
                  <div key={service.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {service.name}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {service.date}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`gap-1 capitalize ${statusStyle(service.status)}`}
                    >
                      {service.status === "completed" ? (
                        <FiCheckCircle className="h-3 w-3" />
                      ) : (
                        <FiXCircle className="h-3 w-3" />
                      )}
                      {service.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>
        </div>
      </main>

      {/* ================= BOTTOM NAVIGATION (mobile/tablet only) ================= */}
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-100 bg-white/95 backdrop-blur lg:hidden dark:border-neutral-900 dark:bg-neutral-950/95">
        <div className="mx-auto flex w-full max-w-md items-center justify-between px-2 py-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeNav === id;
            return (
              <button
                key={id}
                onClick={() => setActiveNav(id)}
                className="flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 transition"
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive
                      ? "text-[#B8860B] dark:text-[#E3B341]"
                      : "text-neutral-400 dark:text-neutral-500"
                  }`}
                />
                <span
                  className={`text-[10px] font-medium ${
                    isActive
                      ? "text-[#B8860B] dark:text-[#E3B341]"
                      : "text-neutral-400 dark:text-neutral-500"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
    </Layout>
  );
}