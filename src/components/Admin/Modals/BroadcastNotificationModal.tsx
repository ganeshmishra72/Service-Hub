// components/Admin/Modals/BroadcastNotificationModal.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FiBell, FiCheck, FiSend, FiUsers, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface BroadcastNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function BroadcastNotificationModal({
  isOpen,
  onClose,
  onSuccess,
}: BroadcastNotificationModalProps) {
  const [targetAudience, setTargetAudience] = useState<"all" | "providers" | "customers" | "city">("providers");
  const [selectedCity, setSelectedCity] = useState("Pune");
  const [title, setTitle] = useState("High Demand Surge in Hinjewadi & Baner");
  const [message, setMessage] = useState("Technicians in West Pune can earn a 20% bonus incentive on all AC & plumbing bookings completed before 8:00 PM today.");
  const [sendPush, setSendPush] = useState(true);
  const [sendSms, setSendSms] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSending(false);
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      onSuccess?.();
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Broadcast Notification Modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <FiX className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <FiBell className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Broadcast Global Push Alert
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Send real-time notifications to marketplace stakeholders
                </p>
              </div>
            </div>

            {sentSuccess ? (
              <div className="my-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <FiCheck className="h-6 w-6" />
                </div>
                <h4 className="text-base font-bold text-emerald-950 dark:text-emerald-200">
                  Broadcast Dispatched Successfully!
                </h4>
                <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Delivered to 842 active online providers in Pune via FCM gateway.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBroadcast} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Target Audience
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "providers", label: "Providers" },
                      { id: "customers", label: "Customers" },
                      { id: "all", label: "All Users" },
                      { id: "city", label: "By City" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTargetAudience(item.id as any)}
                        className={`rounded-xl py-2 text-xs font-semibold transition ${
                          targetAudience === item.id
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-300"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {targetAudience === "city" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Select Target Metro City
                    </label>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option>Pune (West & East)</option>
                      <option>Bengaluru (Whitefield & Koramangala)</option>
                      <option>Mumbai (Western Suburbs & BKC)</option>
                      <option>Delhi NCR (Gurugram & Noida)</option>
                      <option>Hyderabad (Hitec City & Gachibowli)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Notification Headline
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Message Body
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                  />
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendPush}
                      onChange={(e) => setSendPush(e.target.checked)}
                      className="rounded accent-indigo-600"
                    />
                    <span>FCM In-App Push Alert</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendSms}
                      onChange={(e) => setSendSms(e.target.checked)}
                      className="rounded accent-indigo-600"
                    />
                    <span>Priority SMS Gateway</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className="h-10 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSending || !title.trim() || !message.trim()}
                    className="h-10 rounded-xl bg-indigo-600 px-5 text-xs font-semibold text-white shadow-md hover:bg-indigo-700"
                  >
                    {isSending ? (
                      "Broadcasting..."
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <FiSend className="h-3.5 w-3.5" />
                        Send Broadcast
                      </span>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
