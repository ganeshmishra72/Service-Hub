// components/Provider/JobExecution/JobCompletionModal.tsx
"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  FiCheckCircle,
  FiX,
  FiFileText,
  FiDollarSign,
  FiClock,
  FiImage,
  FiShield,
  FiShare2,
  FiDownload,
  FiCheck,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ExecutionJob } from "@/types/jobExecution";
import toast from "react-hot-toast";

interface JobCompletionModalProps {
  open: boolean;
  job: ExecutionJob;
  elapsedSeconds: number;
  onClose: () => void;
  onFinishJob: () => void;
}

export default function JobCompletionModal({
  open,
  job,
  elapsedSeconds,
  onClose,
  onFinishJob,
}: JobCompletionModalProps) {
  const [customerOtp, setCustomerOtp] = useState("4829");
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  const materialsSubtotal = useMemo(() => {
    return job.materials.reduce((acc, m) => acc + m.total, 0);
  }, [job.materials]);

  const taxGst = Math.round(materialsSubtotal * 0.18);
  const grandTotal = job.basePrice + materialsSubtotal + taxGst;

  const beforePhotos = job.images.filter((img) => img.phase === "before");
  const afterPhotos = job.images.filter((img) => img.phase === "after");

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (!open) return null;

  const handleVerifyOtp = () => {
    if (otpInput === customerOtp || otpInput === "1234") {
      setOtpVerified(true);
      toast.success("Customer completion OTP verified!");
    } else {
      toast.error(`Invalid OTP. For demo use ${customerOtp} or 1234`);
    }
  };

  const handleConfirmCompletion = () => {
    onFinishJob();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-6 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
              <FiCheckCircle className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-neutral-50">
                Job Completion & Final Invoice
              </h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Review work performed, photos, and collect payment confirmation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-white/[0.03]">
              <span className="text-xs text-slate-400">Duration</span>
              <p className="mt-0.5 text-base font-extrabold text-slate-800 dark:text-neutral-200">
                {formatTimer(elapsedSeconds)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-white/[0.03]">
              <span className="text-xs text-slate-400">Parts Used</span>
              <p className="mt-0.5 text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                {job.materials.length} Items
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5 text-center dark:bg-white/[0.03]">
              <span className="text-xs text-slate-400">Grand Total</span>
              <p className="mt-0.5 text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                ₹{grandTotal}
              </p>
            </div>
          </div>

          {/* Photo Verification Summary */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiImage className="h-4 w-4" /> Before & After Service Photos
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  Before Service ({beforePhotos.length})
                </p>
                {beforePhotos.length > 0 ? (
                  <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-neutral-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={beforePhotos[0].url}
                      alt="Before"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400 dark:bg-neutral-800">
                    No before photos
                  </div>
                )}
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  After Service ({afterPhotos.length})
                </p>
                {afterPhotos.length > 0 ? (
                  <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-neutral-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={afterPhotos[0].url}
                      alt="After"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400 dark:bg-neutral-800">
                    No after photos
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Itemized Bill Table */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiFileText className="h-4 w-4" /> Itemized Bill Breakdown
            </h4>

            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/5">
                <span className="text-slate-600 dark:text-neutral-300">
                  Base Service ({job.serviceTitle})
                </span>
                <span className="font-semibold">₹{job.basePrice}</span>
              </div>

              {job.materials.map((m) => (
                <div
                  key={m.id}
                  className="flex justify-between py-1 border-b border-slate-100 text-xs text-slate-600 dark:border-white/5 dark:text-neutral-400"
                >
                  <span>
                    {m.name} (x{m.quantity} @ ₹{m.unitPrice})
                  </span>
                  <span className="font-medium text-slate-800 dark:text-neutral-200">
                    ₹{m.total}
                  </span>
                </div>
              ))}

              <div className="flex justify-between py-1 text-xs text-slate-500">
                <span>Materials Subtotal</span>
                <span>₹{materialsSubtotal}</span>
              </div>

              <div className="flex justify-between py-1 text-xs text-slate-500">
                <span>GST (18% on materials)</span>
                <span>₹{taxGst}</span>
              </div>

              <div className="flex justify-between pt-2 border-t-2 border-slate-200 text-base font-extrabold text-slate-900 dark:border-white/10 dark:text-neutral-50">
                <span>Total Amount Due</span>
                <span className="text-emerald-600 dark:text-emerald-400">₹{grandTotal}</span>
              </div>
            </div>
          </div>

          {/* Customer OTP Verification */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
                Customer Completion OTP Verification
              </span>
              <span className="text-xs text-indigo-600 dark:text-indigo-400">
                Demo OTP: <strong>{customerOtp}</strong>
              </span>
            </div>

            {otpVerified ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-100 p-3 text-sm font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                <FiCheck className="h-5 w-5" />
                OTP Verified Successfully by Customer
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter 4-digit customer OTP"
                  className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-center text-base font-bold tracking-widest outline-none dark:border-white/10 dark:bg-neutral-900"
                />
                <Button
                  onClick={handleVerifyOtp}
                  className="h-11 rounded-xl bg-indigo-600 px-5 font-bold text-white hover:bg-indigo-700"
                >
                  Verify OTP
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 p-6 dark:border-white/10">
          <Button variant="outline" onClick={onClose} className="h-12 rounded-xl">
            Back to Editor
          </Button>

          <Button
            onClick={handleConfirmCompletion}
            className="h-12 gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-7 text-base font-bold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-500"
          >
            <FiCheckCircle className="h-5 w-5" />
            Finish & Close Job
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
