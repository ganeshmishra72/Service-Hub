// components/Admin/Layout/AdminLayout.tsx
"use client";

import React, { type ReactNode, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/AuthStore";
import { motion } from "motion/react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import GlobalSearchModal from "../Modals/GlobalSearchModal";
import BroadcastNotificationModal from "../Modals/BroadcastNotificationModal";
import AdminLogoutDialog from "../Modals/AdminLogoutDialog";
import AdminAlertsPanel from "../Alerts/AdminAlertsPanel";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  // useEffect(() => {
  //   if (!isAuthenticated) {
  //     router.replace("/login");
  //   } else if (role !== "ADMIN") {
  //     router.replace(role === "PROVIDER" ? "/provider" : "/home");
  //   }
  // }, [isAuthenticated, role, router]);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Subtle Background Pattern */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 right-1/4 h-[30rem] w-[30rem] rounded-full bg-indigo-500/5 blur-3xl dark:bg-indigo-500/10" />
        <div className="absolute bottom-0 left-1/4 h-[28rem] w-[28rem] rounded-full bg-violet-500/5 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(100,116,139,0.08)_1px,transparent_0)] bg-[size:24px_24px]" />
      </div>

      {/* Persistent Collapsible Sidebar */}
      <AdminSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        onOpenLogout={() => setIsLogoutOpen(true)}
      />

      {/* Main Content Area */}
      <div
        className="transition-all duration-300 ease-out"
        style={{
          paddingLeft: isCollapsed ? "76px" : "272px",
        }}
      >
        {/* Top Header */}
        <AdminHeader
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenBroadcast={() => setIsBroadcastOpen(true)}
          onOpenAlerts={() => setIsAlertsOpen(true)}
          onOpenLogout={() => setIsLogoutOpen(true)}
        />

        {/* Dynamic Page Main Content */}
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="mx-auto w-full max-w-[1720px] p-4 sm:p-6 lg:p-8"
        >
          {children}
        </motion.main>
      </div>

      {/* Global Spotlight Search Modal (Ctrl+K) */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Broadcast Alert Modal */}
      <BroadcastNotificationModal
        isOpen={isBroadcastOpen}
        onClose={() => setIsBroadcastOpen(false)}
      />

      {/* Admin Alerts Panel Drawer */}
      <AdminAlertsPanel
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
      />

      {/* Admin Logout Dialog */}
      <AdminLogoutDialog
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
      />
    </div>
  );
}
