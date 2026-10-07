// components/provider/ProviderLayout.tsx
"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  FiBell,
  FiBriefcase,
  FiChevronRight,
  FiDollarSign,
  FiHome,
  FiMap,
  FiSearch,
  FiTool,
  FiUser,
  FiZap,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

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
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/provider", icon: FiHome },
  { label: "Jobs", href: "/provider/jobs", icon: FiBriefcase },
  { label: "Job Execution", href: "/provider/job-execution", icon: FiTool },
  { label: "Earnings", href: "/provider/earnings", icon: FiDollarSign },
  { label: "Location", href: "/provider/locationcard", icon: FiMap },
  { label: "Notifications", href: "/provider/notifications", icon: FiBell },
  { label: "Profile", href: "/provider/profile", icon: FiUser },
];

export default function ProviderLayout({
  children,
  providerName = "Rahul Sharma",
  providerRole = "Plumbing Specialist",
  notificationCount = 3,
}: ProviderLayoutProps) {
  const pathname = usePathname();

  const isActive = (href: string): boolean =>
    href === "/provider" ? pathname === href : pathname.startsWith(href);

  const activeLabel =
    NAV_ITEMS.find((item) => isActive(item.href))?.label ?? "Home";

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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-slate-200/70 bg-white/70 p-5 backdrop-blur-xl lg:flex dark:border-white/10 dark:bg-neutral-900/60">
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
            <span className="text-lg font-semibold tracking-tight">
              ServiceHub
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Provider Console
            </span>
          </span>
        </Link>

        <Separator className="my-5 bg-slate-200/70 dark:bg-white/10" />

        <nav aria-label="Provider navigation" className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-neutral-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70 dark:bg-indigo-500/10 dark:ring-indigo-400/20"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="relative h-[18px] w-[18px]" />
                <span className="relative flex-1">{item.label}</span>
                {item.label === "Notifications" && notificationCount > 0 && (
                  <Badge className="relative h-5 min-w-5 rounded-full bg-indigo-600 px-1.5 text-[11px] text-white hover:bg-indigo-600">
                    {notificationCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>

        <motion.div
          whileHover={{ y: -2 }}
          className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-3 shadow-sm dark:border-white/10 dark:bg-white/5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
            {initials}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-semibold">
              {providerName}
            </span>
            <span className="block truncate text-xs text-slate-500 dark:text-neutral-400">
              {providerRole}
            </span>
          </span>
          <FiChevronRight className="h-4 w-4 text-slate-400" />
        </motion.div>
      </aside>

      {/* Main column */}
      <div className="lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-950/70">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-10">
            <Link
              href="/provider"
              aria-label="ServiceHub provider home"
              className="flex items-center gap-2 lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30">
                <FiZap className="h-4 w-4" />
              </span>
              <span className="text-base font-semibold tracking-tight">
                ServiceHub
              </span>
            </Link>

            <div className="hidden lg:block">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Provider
              </p>
              <h2 className="text-lg font-semibold tracking-tight">
                {activeLabel}
              </h2>
            </div>

            <div className="relative ml-auto hidden max-w-sm flex-1 md:block">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search jobs and customers"
                placeholder="Search jobs, customers..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:placeholder:text-neutral-500"
              />
            </div>

            <div className="ml-auto flex items-center gap-2 md:ml-0">
              <Button
                
                variant="ghost"
                size="icon"
                aria-label={`Notifications, ${notificationCount} unread`}
                className="relative h-11 w-11 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Link href="/provider/notifications">
                  <FiBell className="h-5 w-5" />
                  {notificationCount > 0 && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-neutral-950" />
                  )}
                </Link>
              </Button>
              <Link
                href="/provider/profile"
                aria-label="Open profile"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 lg:hidden"
              >
                {initials}
              </Link>
            </div>
          </div>
        </header>

        {/* Content */}
        <motion.main
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8"
        >
          {children}
        </motion.main>
      </div>

      {/* Mobile / tablet bottom navigation */}
      <nav
        aria-label="Provider bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/70 bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-neutral-900/85"
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-between px-2">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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
                  <motion.span
                    whileTap={{ scale: 0.88 }}
                    className="relative flex items-center justify-center"
                  >
                    <Icon className="h-5 w-5" />
                    {item.label === "Notifications" && notificationCount > 0 && (
                      <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-rose-500" />
                    )}
                  </motion.span>
                  <span className="max-w-full truncate px-0.5">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}