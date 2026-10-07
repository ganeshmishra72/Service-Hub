// components/Provider/Auth/LogoutConfirmationDialog.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { FiAlertTriangle, FiLogOut, FiX, FiCheck } from "react-icons/fi";
import { useAuthStore } from "@/store/AuthStore";
import { Button } from "@/components/ui/button";

interface LogoutConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
}

export default function LogoutConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
}: LogoutConfirmationDialogProps) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Close on Escape key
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
      if (onConfirm) {
        onConfirm();
      } else {
        // Clear Zustand auth state
        logout(false);
        // Short pause for tactile feedback
        await new Promise((resolve) => setTimeout(resolve, 600));
        router.push("/");
      }
    } catch (err) {
      console.error("Logout error:", err);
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
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !isLoggingOut && onClose()}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            {/* Top close button */}
            <button
              type="button"
              onClick={onClose}
              disabled={isLoggingOut}
              aria-label="Close logout dialog"
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <FiX className="h-5 w-5" />
            </button>

            {/* Warning Icon Badge */}
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/10">
              <motion.div
                initial={{ rotate: -15, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
              >
                <FiLogOut className="h-7 w-7" />
              </motion.div>
            </div>

            {/* Content */}
            <div className="text-center">
              <h3
                id="logout-dialog-title"
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Are you sure you want to log out?
              </h3>
              <p
                id="logout-dialog-desc"
                className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-neutral-400"
              >
                You will stop receiving high-priority service requests and direct customer messages in your area until you sign back in.
              </p>
            </div>

            {/* Quick stats reminder */}
            <div className="my-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs dark:border-white/5 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between text-slate-600 dark:text-neutral-300">
                <span>Active Availability:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  ● Will Switch Offline
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-slate-600 dark:text-neutral-300">
                <span>Pending Today's Payouts:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  ₹1,850 (Safe in Wallet)
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoggingOut}
                aria-label="Cancel logout and stay logged in"
                className="h-11 rounded-xl border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                aria-label="Confirm logout"
                className="h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 hover:from-rose-500 hover:to-red-500"
              >
                {isLoggingOut ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Logging out...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <FiLogOut className="h-4 w-4" />
                    Logout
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
