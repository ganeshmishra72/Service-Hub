// components/Admin/Layout/AdminHeader.tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiBell,
  FiChevronRight,
  FiDownload,
  FiMenu,
  FiSearch,
  FiSend,
  FiShield,
  FiZap,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "@/lib/ThemeToggle";

interface AdminHeaderProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenSearch: () => void;
  onOpenBroadcast: () => void;
  onOpenAlerts: () => void;
  onOpenLogout: () => void;
}

export default function AdminHeader({
  isCollapsed,
  onToggleCollapse,
  onOpenSearch,
  onOpenBroadcast,
  onOpenAlerts,
  onOpenLogout,
}: AdminHeaderProps) {
  const pathname = usePathname();

  // Generate dynamic breadcrumbs
  const pathSegments = pathname.split("/").filter(Boolean);
  const pageTitle =
    pathSegments.length <= 1
      ? "Executive Overview"
      : pathSegments[pathSegments.length - 1]
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:h-[70px] lg:px-8 dark:border-white/10 dark:bg-neutral-950/80">
      {/* Left: Mobile collapse button & Breadcrumb */}
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          variant="ghost"
          onClick={onToggleCollapse}
          aria-label="Toggle Sidebar"
          className="h-9 w-9 rounded-xl text-slate-500"
        >
          <FiMenu className="h-5 w-5" />
        </Button>

        <div className="hidden sm:block">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-neutral-500">
            <Link href="/admin" className="hover:text-slate-700 dark:hover:text-neutral-300">
              Admin
            </Link>
            {pathSegments.slice(1).map((segment) => (
              <React.Fragment key={segment}>
                <FiChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium text-slate-700 dark:text-neutral-300 capitalize">
                  {segment.replace("-", " ")}
                </span>
              </React.Fragment>
            ))}
          </nav>
          <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Center: Global Search Bar Trigger */}
      <div className="mx-4 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Open global search (Press Ctrl+K)"
          className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-xs text-slate-500 shadow-xs transition hover:border-indigo-300 hover:bg-white dark:border-white/10 dark:bg-neutral-900/60 dark:text-neutral-400 dark:hover:border-indigo-500/30"
        >
          <div className="flex items-center gap-2.5">
            <FiSearch className="h-4 w-4 text-slate-400" />
            <span>Search bookings, customers, providers, or IDs...</span>
          </div>
          <kbd className="hidden rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 sm:inline-block dark:bg-neutral-800 dark:text-neutral-300">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Quick Actions, Theme, Alerts & Admin Menu */}
      <div className="flex items-center gap-2">
        {/* Quick Broadcast Button */}
        <Button
          size="sm"
          onClick={onOpenBroadcast}
          className="hidden md:flex h-9 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          <FiSend className="mr-1.5 h-3.5 w-3.5" />
          Broadcast Alert
        </Button>

        {/* Export Data Button */}
        <Button
          size="sm"
          variant="outline"
          onClick={() => alert("Generating daily GMV & booking reconciliation CSV export...")}
          className="hidden lg:flex h-9 rounded-xl border-slate-200 text-xs font-medium dark:border-white/10"
        >
          <FiDownload className="mr-1.5 h-3.5 w-3.5" />
          Export Report
        </Button>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Alerts Panel Trigger Button */}
        <Button
          size="icon"
          variant="ghost"
          onClick={onOpenAlerts}
          aria-label="Open Admin Alerts & Incidents Center"
          className="relative h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"
        >
          <FiBell className="h-5 w-5" />
          <span className="absolute right-2 top-2 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
          </span>
        </Button>

        {/* Admin Avatar Menu */}
        <button
          type="button"
          onClick={onOpenLogout}
          title="Super Admin: Vikramaditya Rao"
          aria-label="Admin Profile & Settings"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-xs font-bold text-white shadow-md shadow-indigo-500/20"
        >
          VR
        </button>
      </div>
    </header>
  );
}
