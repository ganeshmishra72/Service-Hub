// components/Admin/Layout/AdminSidebar.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiActivity,
  FiAlertTriangle,
  FiBarChart2,
  FiBriefcase,
  FiCalendar,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiDollarSign,
  FiFileText,
  FiGlobe,
  FiGrid,
  FiHome,
  FiLayers,
  FiList,
  FiLock,
  FiLogOut,
  FiMap,
  FiMapPin,
  FiMessageSquare,
  FiPercent,
  FiPieChart,
  FiRefreshCw,
  FiSettings,
  FiShield,
  FiTag,
  FiTool,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface NavItemDef {
  label: string;
  href: string;
  icon: IconType;
  badge?: string;
  badgeColor?: string;
}

interface NavSectionDef {
  title: string;
  items: NavItemDef[];
}

export const ADMIN_NAV_SECTIONS: NavSectionDef[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/admin", icon: FiHome },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Customers", href: "/admin/customers", icon: FiUsers },
      { label: "Providers", href: "/admin/providers", icon: FiBriefcase },
      { label: "Provider Verification", href: "/admin/verification", icon: FiShield, badge: "14 KYC", badgeColor: "bg-rose-500" },
      { label: "Services", href: "/admin/services", icon: FiTool },
      { label: "Categories", href: "/admin/categories", icon: FiGrid },
      { label: "Pricing & Commissions", href: "/admin/pricing", icon: FiPercent },
      { label: "Locations & Zones", href: "/admin/locations", icon: FiMapPin },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Live Bookings", href: "/admin/live-bookings", icon: FiActivity, badge: "48 Live", badgeColor: "bg-emerald-500" },
      { label: "Booking Management", href: "/admin/bookings", icon: FiCalendar },
      { label: "Cancellations", href: "/admin/cancellations", icon: FiFileText },
      { label: "Complaints & Support", href: "/admin/complaints", icon: FiMessageSquare, badge: "6 Open", badgeColor: "bg-amber-500" },
      { label: "Disputes & Mediation", href: "/admin/disputes", icon: FiAlertTriangle },
      { label: "Refunds", href: "/admin/refunds", icon: FiRefreshCw },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      { label: "Revenue & GMV", href: "/admin/revenue", icon: FiDollarSign },
      { label: "Booking Analytics", href: "/admin/analytics/bookings", icon: FiBarChart2 },
      { label: "Provider Performance", href: "/admin/analytics/providers", icon: FiTrendingUp },
      { label: "Customer Cohorts", href: "/admin/analytics/customers", icon: FiPieChart },
    ],
  },
  {
    title: "SETTINGS",
    items: [
      { label: "System Settings", href: "/admin/settings", icon: FiSettings },
      { label: "Admin Roles & ACL", href: "/admin/roles", icon: FiLock },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: FiList },
    ],
  },
];

interface AdminSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenLogout: () => void;
}

export default function AdminSidebar({
  isCollapsed,
  onToggleCollapse,
  onOpenLogout,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string): boolean => {
    if (href === "/admin") {
      return pathname === "/admin" || pathname === "/admin/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 76 : 272 }}
      transition={{ type: "spring", stiffness: 350, damping: 32 }}
      className="fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/90"
    >
      {/* Top Brand & Collapse Toggle */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200/80 dark:border-white/10">
        {!isCollapsed ? (
          <Link
            href="/admin"
            aria-label="ServiceHub Admin Home"
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white shadow-md shadow-indigo-500/30">
              <FiZap className="h-5 w-5" />
            </span>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  ServiceHub
                </span>
                <Badge className="bg-indigo-100 text-[10px] text-indigo-700 font-bold dark:bg-indigo-500/20 dark:text-indigo-300">
                  ADMIN
                </Badge>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                Enterprise Command Center
              </span>
            </div>
          </Link>
        ) : (
          <Link
            href="/admin"
            aria-label="ServiceHub Admin Home"
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-800 text-white shadow-md"
          >
            <FiZap className="h-5 w-5" />
          </Link>
        )}

        <Button
          size="icon"
          variant="ghost"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`h-8 w-8 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 ${
            isCollapsed ? "hidden" : "flex"
          }`}
        >
          <FiChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Nav List with Sections */}
      <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_SECTIONS.map((section) => (
          <div key={section.title} className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-bold tracking-wider text-slate-400 dark:text-neutral-500 uppercase">
                {section.title}
              </p>
            )}

            {section.items.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold outline-none transition-colors ${
                    active
                      ? "text-indigo-700 dark:text-indigo-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-neutral-100"
                  } ${isCollapsed ? "justify-center px-0" : ""}`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-sidebar-active"
                      className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70 dark:bg-indigo-500/15 dark:ring-indigo-400/20"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}

                  <Icon
                    className={`relative h-[18px] w-[18px] flex-none transition group-hover:scale-110 ${
                      active
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-slate-400 dark:text-neutral-500"
                    }`}
                  />

                  {!isCollapsed && (
                    <>
                      <span className="relative flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`relative rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-xs ${
                            item.badgeColor || "bg-indigo-600"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}

                  {isCollapsed && item.badge && (
                    <span
                      className={`absolute right-1 top-1 h-2 w-2 rounded-full ${
                        item.badgeColor || "bg-indigo-600"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Admin Profile Card at Bottom */}
      <div className="border-t border-slate-200/80 p-3 dark:border-white/10">
        {!isCollapsed ? (
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-slate-50/70 p-2.5 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-xs font-bold text-white shadow-sm">
                VR
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  Vikramaditya Rao
                </p>
                <p className="truncate text-[10px] font-medium text-slate-500 dark:text-neutral-400">
                  Super Admin
                </p>
              </div>
            </div>

            <Button
              size="icon"
              variant="ghost"
              onClick={onOpenLogout}
              aria-label="Admin Logout"
              className="h-8 w-8 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
            >
              <FiLogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenLogout}
            title="Vikramaditya Rao (Super Admin) - Click to log out"
            aria-label="Admin Profile & Logout"
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-xs font-bold text-white shadow-sm"
          >
            VR
          </button>
        )}
      </div>
    </motion.aside>
  );
}
