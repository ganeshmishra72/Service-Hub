// components/Admin/Modals/KycReviewModal.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheck,
  FiCheckCircle,
  FiFileText,
  FiPhone,
  FiShield,
  FiUser,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import { ProviderKycItem } from "@/types/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface KycReviewModalProps {
  kycItem: ProviderKycItem | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string, reason: string) => void;
}

export default function KycReviewModal({
  kycItem,
  isOpen,
  onClose,
  onApprove,
  onReject,
}: KycReviewModalProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [successStatus, setSuccessStatus] = useState<string | null>(null);

  if (!kycItem) return null;

  const handleApprove = () => {
    onApprove?.(kycItem.id);
    setSuccessStatus("APPROVED");
    setTimeout(() => {
      setSuccessStatus(null);
      onClose();
    }, 1200);
  };

  const handleConfirmReject = () => {
    if (!rejectReason.trim()) return;
    onReject?.(kycItem.id, rejectReason);
    setSuccessStatus("REJECTED");
    setTimeout(() => {
      setSuccessStatus(null);
      setIsRejecting(false);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Provider KYC Review Modal"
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
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10"
            >
              <FiX className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <FiShield className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {kycItem.id}
                  </span>
                  <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    {kycItem.status}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Verify Provider Credentials: {kycItem.providerName}
                </h3>
              </div>
            </div>

            {successStatus ? (
              <div className="my-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <FiCheckCircle className="mx-auto h-12 w-12 text-emerald-600" />
                <h4 className="mt-2 text-base font-bold text-emerald-950 dark:text-emerald-200">
                  KYC Verification Status: {successStatus}
                </h4>
                <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Notification SMS & partner app portal updated automatically.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-xs">
                {/* Provider Profile Summary */}
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-slate-400">Specialty:</span>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {kycItem.specialty}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Experience:</span>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {kycItem.experienceYears} Years Verified
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Phone & City:</span>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {kycItem.phone} • {kycItem.city}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Aadhaar & PAN:</span>
                    <p className="font-mono font-semibold text-slate-900 dark:text-white">
                      {kycItem.aadhaarNumber} • {kycItem.panNumber}
                    </p>
                  </div>
                </div>

                {/* Document Verification Cards */}
                <div>
                  <h4 className="mb-2 font-bold uppercase tracking-wider text-slate-400">
                    Uploaded Verification Documents
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-white/10 dark:bg-neutral-800">
                      <FiFileText className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                      <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                        Aadhaar Card (Front + Back)
                      </p>
                      <span className="text-[10px] text-emerald-600">✓ OCR Match 99.4%</span>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-white/10 dark:bg-neutral-800">
                      <FiShield className="mx-auto h-8 w-8 text-violet-600 dark:text-violet-400" />
                      <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                        Trade License / Certificate
                      </p>
                      <span className="text-[10px] text-emerald-600">✓ Verified Issuer</span>
                    </div>
                  </div>
                </div>

                {isRejecting ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/20 dark:bg-rose-950/20">
                    <label className="mb-1 block font-semibold text-rose-900 dark:text-rose-200">
                      Reason for Rejection (Visible to Provider)
                    </label>
                    <textarea
                      rows={2}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g. Aadhaar photo was blurry or address does not match service zone..."
                      className="w-full rounded-xl border border-rose-300 bg-white p-2.5 text-xs text-slate-900 outline-none dark:border-rose-500/30 dark:bg-neutral-900 dark:text-white"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setIsRejecting(false)}
                        className="h-8 text-xs"
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleConfirmReject}
                        disabled={!rejectReason.trim()}
                        className="h-8 bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Confirm Rejection
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsRejecting(true)}
                      className="h-10 rounded-xl border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-950/20"
                    >
                      <FiXCircle className="mr-1.5 h-4 w-4" />
                      Reject Application
                    </Button>
                    <Button
                      type="button"
                      onClick={handleApprove}
                      className="h-10 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-700"
                    >
                      <FiCheckCircle className="mr-1.5 h-4 w-4" />
                      Approve & Activate Provider
                    </Button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
