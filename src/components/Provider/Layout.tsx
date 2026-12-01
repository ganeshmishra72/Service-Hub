// components/provider/ProviderLayout.tsx
"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiActivity,
  FiBarChart2,
  FiBell,
  FiBriefcase,
  FiChevronRight,
  FiDollarSign,
  FiGrid,
  FiHome,
  FiLifeBuoy,
  FiLogOut,
  FiMap,
  FiMenu,
  FiSearch,
  FiSettings,
  FiStar,
  FiTool,
  FiUser,
  FiX,
  FiZap,
} from "react-icons/fi";
import { MdOutlineStorefront } from "react-icons/md";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ThemeToggle from "@/lib/ThemeToggle";
import LogoutConfirmationDialog from "./Auth/LogoutConfirmationDialog";

interface ProviderLayoutProps {
  children: ReactNode;
  providerName?: string;
  providerRole?: string;
  notificationCount?: number;
}

interface NavItem {
  label: string;
  href: string;
  icon: IconType;
  badge?: string;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/provider", icon: FiHome },
  { label: "Requests", href: "/provider/request", icon: FiZap, badge: "New" },
  { label: "Jobs", href: "/provider/jobs", icon: FiBriefcase },
  { label: "Execution", href: "/provider/job-execution", icon: FiTool },
  { label: "Status Flow", href: "/provider/status-flow", icon: FiActivity },
  { label: "Business", href: "/provider/business", icon: MdOutlineStorefront },
  { label: "Earnings", href: "/provider/earnings", icon: FiDollarSign },
  { label: "Performance", href: "/provider/performance", icon: FiBarChart2 },
  { label: "Reviews", href: "/provider/reviews", icon: FiStar },
  { label: "Support", href: "/provider/support", icon: FiLifeBuoy },
  { label: "Settings", href: "/provider/settings", icon: FiSettings },
];

const MOBILE_BOTTOM_ITEMS: NavItem[] = [
  { label: "Home", href: "/provider", icon: FiHome },
  { label: "Jobs", href: "/provider/jobs", icon: FiBriefcase },
  { label: "Execution", href: "/provider/job-execution", icon: FiTool },
  { label: "Earnings", href: "/provider/earnings", icon: FiDollarSign },
  { label: "Support", href: "/provider/support", icon: FiLifeBuoy },
];

import { useAuthStore } from "@/store/AuthStore";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProviderLayout({
  children,
  providerName = "Rahul Sharma",
  providerRole = "AC & Plumbing Specialist",
  notificationCount = 3,
}: ProviderLayoutProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  // useEffect(() => {
  //   if (!isAuthenticated) {
  //     router.replace("/login");
  //   } else if (role !== "PROVIDER") {
  //     router.replace(role === "ADMIN" ? "/admin/dashboard" : "/home");
  //   }
  // }, [isAuthenticated, role, router]);

  const pathname = usePathname();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const isActive = (href: string): boolean =>
    href === "/provider" ? pathname === href : pathname.startsWith(href);

  const activeLabel =
    PRIMARY_NAV_ITEMS.find((item) => isActive(item.href))?.label ?? "Dashboard";

  const initials = providerName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Background decoration */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 right-0 h-[28rem] w-[28rem] rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/10" />
        <div className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(100,116,139,0.12)_1px,transparent_0)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-slate-200/70 bg-white/80 p-5 backdrop-blur-xl lg:flex dark:border-white/10 dark:bg-neutral-900/70">
        {/* Brand */}
        <Link
          href="/provider"
          aria-label="ServiceHub provider home"
          className="group flex items-center gap-3 rounded-2xl p-2"
        >
          <motion.span
            whileHover={{ rotate: -8, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30"
          >
            <FiZap className="h-5 w-5" />
          </motion.span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight">
              ServiceHub
            </span>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Provider Portal
            </span>
          </span>
        </Link>

        {/* Online Status Switch Card */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/5 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-3 w-3 rounded-full transition-colors ${
                isOnline
                  ? "bg-emerald-500 shadow-md shadow-emerald-500/50"
                  : "bg-slate-400"
              }`}
            />
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-neutral-200">
                {isOnline ? "Online & Ready" : "Offline / On Break"}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-neutral-400">
                {isOnline ? "Receiving instant requests" : "Job radar paused"}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isOnline}
            aria-label="Toggle Online Status"
            onClick={() => setIsOnline(!isOnline)}
            className={`relative inline-flex h-5 w-9 flex-none cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isOnline ? "bg-emerald-600" : "bg-slate-300 dark:bg-neutral-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                isOnline ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <Separator className="my-3.5 bg-slate-200/70 dark:bg-white/10" />

        {/* Navigation list */}
        <nav
          aria-label="Provider navigation"
          className="no-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto pr-1"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? "font-bold text-indigo-700 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-neutral-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70 dark:bg-indigo-500/10 dark:ring-indigo-400/20"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon
                  className={`relative h-[18px] w-[18px] transition group-hover:scale-110 ${
                    active
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-slate-400 dark:text-neutral-500"
                  }`}
                />
                <span className="relative flex-1">{item.label}</span>
                {item.badge && (
                  <Badge className="relative h-5 rounded-md bg-indigo-600 px-1.5 text-[10px] text-white">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>

        <Separator className="my-3.5 bg-slate-200/70 dark:bg-white/10" />

        {/* Provider Profile & Logout Row */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/80 p-2.5 shadow-sm dark:border-white/10 dark:bg-white/5">
          <Link
            href="/provider/profile"
            aria-label="Open provider profile"
            className="flex min-w-0 flex-1 items-center gap-2.5"
          >
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">
              {initials}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">
                {providerName}
              </span>
              <span className="block truncate text-[11px] text-slate-500 dark:text-neutral-400">
                {providerRole}
              </span>
            </div>
          </Link>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsLogoutOpen(true)}
            aria-label="Open logout dialog"
            className="h-8 w-8 rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
          >
            <FiLogOut className="h-4 w-4" />
          </Button>
        </div>
      </aside>

      {/* Main column */}
      <div className="lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-950/80">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-10">
            {/* Left: Mobile Brand & Menu trigger */}
            <div className="flex items-center gap-3">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="h-10 w-10 rounded-xl lg:hidden"
              >
                <FiMenu className="h-5 w-5" />
              </Button>

              <Link
                href="/provider"
                aria-label="ServiceHub provider home"
                className="flex items-center gap-2 lg:hidden"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30">
                  <FiZap className="h-4 w-4" />
                </span>
                <span className="text-base font-bold tracking-tight">
                  ServiceHub
                </span>
              </Link>

              {/* Desktop breadcrumb */}
              <div className="hidden lg:block">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  Provider Portal
                </p>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {activeLabel}
                </h2>
              </div>
            </div>

            {/* Middle: Quick Search */}
            <div className="relative hidden max-w-md flex-1 md:block">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search jobs, requests, or support topics"
                placeholder="Search jobs, customers, support topics..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:placeholder:text-neutral-500"
              />
            </div>

            {/* Right: Actions, Theme, Notifications, Avatar */}
            <div className="flex items-center gap-2">
              {/* Online quick badge for mobile/header */}
              <button
                type="button"
                onClick={() => setIsOnline(!isOnline)}
                className={`hidden sm:flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                  isOnline
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-neutral-400"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                  }`}
                />
                <span>{isOnline ? "Online" : "Offline"}</span>
              </button>

              {/* Theme Toggle Button */}
              <ThemeToggle />

              {/* Notification Button */}
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Notifications, ${notificationCount} unread`}
                className="relative h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Link href="/provider/notifications">
                  <FiBell className="h-5 w-5" />
                  {notificationCount > 0 && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-neutral-950" />
                  )}
                </Link>
              </Button>

              {/* Support Quick Link */}
              <Link
                href="/provider/support"
                aria-label="Open Support & Help Center"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-neutral-300 dark:hover:bg-white/10"
              >
                <FiLifeBuoy className="h-5 w-5" />
              </Link>

              {/* User Profile Avatar */}
              <Link
                href="/provider/settings"
                aria-label="Open settings"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-md shadow-indigo-500/20 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {initials}
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8"
        >
          {children}
        </motion.main>
      </div>

      {/* Mobile Drawer / Slide Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            className="fixed inset-0 z-50 lg:hidden"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="relative flex h-full w-80 max-w-[85vw] flex-col bg-white p-5 shadow-2xl dark:bg-neutral-900"
            >
              {/* Top Close */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
                    <FiZap className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">ServiceHub</h3>
                    <p className="text-[10px] text-slate-500">Provider Console</p>
                  </div>
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="h-9 w-9 rounded-xl"
                >
                  <FiX className="h-5 w-5" />
                </Button>
              </div>

              {/* Online switch */}
              <div className="my-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/5">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                    }`}
                  />
                  <span className="text-xs font-semibold">
                    {isOnline ? "Online & Available" : "Offline"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOnline(!isOnline)}
                  className={`h-5 w-9 rounded-full transition-colors ${
                    isOnline ? "bg-emerald-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      isOnline ? "translate-x-4" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              {/* Navigation Items */}
              <nav aria-label="Mobile Drawer Navigation" className="flex-1 space-y-1 overflow-y-auto py-2">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                          : "text-slate-700 hover:bg-slate-50 dark:text-neutral-300 dark:hover:bg-white/5"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="flex-1">{item.label}</span>
                      {item.badge && (
                        <Badge className="bg-indigo-600 text-[10px] text-white">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Bottom Drawer Actions */}
              <div className="border-t border-slate-100 pt-3 dark:border-white/5">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsLogoutOpen(true);
                  }}
                  className="w-full justify-start rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20"
                >
                  <FiLogOut className="mr-2 h-4 w-4" />
                  <span>Log Out</span>
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile / Tablet Bottom Navigation */}
      <nav
        aria-label="Provider mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-neutral-900/90"
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2">
          {MOBILE_BOTTOM_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold outline-none transition-colors ${
                    active
                      ? "text-indigo-600 dark:text-indigo-300"
                      : "text-slate-500 dark:text-neutral-400"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bottom-active"
                      className="absolute top-0 h-1 w-8 rounded-b-full bg-indigo-600 dark:bg-indigo-400"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className="h-5 w-5" />
                  <span className="max-w-full truncate px-0.5">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmationDialog
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
      />
    </div>
  );
}