// components/Admin/Modals/AdminLogoutDialog.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { FiAlertTriangle, FiLogOut, FiShield, FiX } from "react-icons/fi";
import { useAuthStore } from "@/store/AuthStore";
import { Button } from "@/components/ui/button";

interface AdminLogoutDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminLogoutDialog({
  isOpen,
  onClose,
}: AdminLogoutDialogProps) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoggingOut) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoggingOut, onClose]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      logout(false);
      await new Promise((resolve) => setTimeout(resolve, 500));
      router.push("/login");
    } catch (err) {
      console.error("Admin logout error:", err);
    } finally {
      setIsLoggingOut(false);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-logout-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isLoggingOut && onClose()}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isLoggingOut}
              aria-label="Close dialog"
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <FiX className="h-5 w-5" />
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/10">
              <FiShield className="h-7 w-7" />
            </div>

            <div className="text-center">
              <h3
                id="admin-logout-title"
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Sign out of Admin Console?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                You will terminate your privileged administrator session and audit trail on this machine.
              </p>
            </div>

            <div className="my-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs dark:border-white/5 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between text-slate-600 dark:text-neutral-300">
                <span>Active Admin Role:</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  Super Administrator
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-slate-600 dark:text-neutral-300">
                <span>IP Address:</span>
                <span className="font-mono text-slate-900 dark:text-white">
                  103.21.144.92 (Pune HQ)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoggingOut}
                className="h-11 rounded-xl border-slate-200 text-xs font-semibold"
              >
                Stay Signed In
              </Button>
              <Button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-xs font-semibold text-white shadow-lg shadow-rose-500/25 hover:from-rose-500 hover:to-red-500"
              >
                {isLoggingOut ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing out...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <FiLogOut className="h-4 w-4" />
                    End Session
                  </span>
                )}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
