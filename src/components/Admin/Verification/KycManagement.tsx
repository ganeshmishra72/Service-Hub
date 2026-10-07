// components/Admin/Verification/KycManagement.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "../Layout/AdminLayout";
import { PENDING_KYC_DATA } from "@/lib/admin-mock-data";
import { ProviderKycItem } from "@/types/admin";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiDownload,
  FiEye,
  FiFileText,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiUserCheck,
  FiX,
  FiXCircle,
} from "react-icons/fi";

export default function KycManagement() {
  const [kycQueue, setKycQueue] = useState<ProviderKycItem[]>(PENDING_KYC_DATA);
  const [selectedKyc, setSelectedKyc] = useState<ProviderKycItem | null>(PENDING_KYC_DATA[0]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Approval / Rejection Confirmation State
  const [showConfirmApprove, setShowConfirmApprove] = useState(false);
  const [showConfirmReject, setShowConfirmReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleApprove = (id: string) => {
    setKycQueue((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: "APPROVED" } : k))
    );
    if (selectedKyc && selectedKyc.id === id) {
      setSelectedKyc({ ...selectedKyc, status: "APPROVED" });
    }
    setShowConfirmApprove(false);
    showToast(`Provider KYC for ${selectedKyc?.providerName} APPROVED & Activated!`);
  };

  const handleReject = (id: string) => {
    if (!rejectReason.trim()) return;
    setKycQueue((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: "REJECTED" } : k))
    );
    if (selectedKyc && selectedKyc.id === id) {
      setSelectedKyc({ ...selectedKyc, status: "REJECTED" });
    }
    setShowConfirmReject(false);
    showToast(`Provider KYC Rejected: ${rejectReason}`);
    setRejectReason("");
  };

  const handleRequestResubmit = (id: string) => {
    setKycQueue((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: "PENDING" } : k))
    );
    showToast(`Resubmission request SMS sent to ${selectedKyc?.phone}`);
  };

  const filtered = kycQueue.filter(
    (k) => statusFilter === "ALL" || k.status === statusFilter
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Toast Notification */}
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-xl">
            <FiCheckCircle className="h-4 w-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                Government Compliance SLA
              </Badge>
              <span className="text-xs text-slate-500">
                Avg Review Turnaround: <strong>1.8 Hours</strong>
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Provider Verification & KYC Desk
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Audit government Aadhaar credentials, trade council licenses, and police verification clearance before enabling partner dispatch.
            </p>
          </div>

          <div className="flex gap-2">
            {["ALL", "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === s
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-neutral-800 dark:border-white/10 dark:text-neutral-300"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Visual KYC Workflow Timeline Stepper */}
        <Card className="p-5 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Standard Verification Lifecycle Pipeline
          </h3>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {[
              { step: 1, label: "Documents Submitted", desc: "Aadhaar & Trade License upload", status: "Done" },
              { step: 2, label: "Automated OCR Verification", desc: "Govt Database Name & ID Match", status: "Done" },
              { step: 3, label: "Executive Admin Review", desc: "Manual Compliance Inspection", status: "Active" },
              { step: 4, label: "Approved / Rejected", desc: "Dispatch Permission Granted", status: "Pending" },
              { step: 5, label: "Provider App Notified", desc: "Instant SMS & Portal Update", status: "Pending" },
            ].map((st, i) => (
              <React.Fragment key={st.step}>
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${
                      st.status === "Done"
                        ? "bg-emerald-600 text-white"
                        : st.status === "Active"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                        : "border border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-neutral-800"
                    }`}
                  >
                    {st.status === "Done" ? <FiCheck className="h-4 w-4" /> : st.step}
                  </div>
                  <div className="leading-tight">
                    <p className="font-bold text-slate-900 dark:text-white text-xs">{st.label}</p>
                    <p className="text-[10px] text-slate-400">{st.desc}</p>
                  </div>
                </div>
                {i < 4 && (
                  <FiArrowRight className="hidden md:block h-4 w-4 text-slate-300 dark:text-neutral-700" />
                )}
              </React.Fragment>
            ))}
          </div>
        </Card>

        {/* Main Dual Work Area: Queue Table (Left) + High-Res Document Preview (Right) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Verification Queue Table */}
          <div className="lg:col-span-5">
            <Card className="h-full border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5 mb-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Pending Verification Queue
                </h3>
                <Badge className="bg-rose-500 text-white text-[10px]">
                  {filtered.length} In Queue
                </Badge>
              </div>

              <div className="space-y-2">
                {filtered.map((item) => {
                  const isSelected = selectedKyc?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedKyc(item)}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/70 shadow-xs dark:border-indigo-400 dark:bg-indigo-950/20"
                          : "border-slate-100 bg-slate-50/70 hover:border-slate-200 dark:border-white/5 dark:bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-xs">
                            {item.providerName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 dark:text-white text-xs">
                                {item.providerName}
                              </span>
                              <Badge
                                className={
                                  item.status === "APPROVED"
                                    ? "bg-emerald-100 text-emerald-800 text-[9px]"
                                    : item.status === "REJECTED"
                                    ? "bg-rose-100 text-rose-800 text-[9px]"
                                    : "bg-amber-100 text-amber-800 text-[9px]"
                                }
                              >
                                {item.status}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-slate-500">{item.specialty} • {item.city}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[10px] text-slate-400 dark:border-white/5">
                        <span>Submitted: {item.submittedAt}</span>
                        <span className="font-mono">Aadhaar: {item.aadhaarNumber}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right Column: Full Document Inspector & Approval Panel */}
          <div className="lg:col-span-7">
            {selectedKyc ? (
              <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-neutral-900/80 space-y-5">
                {/* Header Profile Summary */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-white/5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        Application #{selectedKyc.id}
                      </span>
                      <Badge className="bg-indigo-100 text-indigo-700 text-[10px]">
                        Reviewer: Vikramaditya Rao
                      </Badge>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {selectedKyc.providerName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedKyc.specialty} • {selectedKyc.experienceYears} Years Verified Experience • {selectedKyc.city}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400">OCR AI Match Confidence</span>
                    <p className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                      99.4% MATCH
                    </p>
                  </div>
                </div>

                {/* Metadata Ledger */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-[10px] text-slate-400">Aadhaar Card No.</span>
                    <p className="font-mono font-bold text-slate-900 dark:text-white">{selectedKyc.aadhaarNumber}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">PAN Card No.</span>
                    <p className="font-mono font-bold text-slate-900 dark:text-white">{selectedKyc.panNumber}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Phone Contact</span>
                    <p className="font-mono font-bold text-slate-900 dark:text-white">{selectedKyc.phone}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Email Address</span>
                    <p className="font-bold text-slate-900 dark:text-white truncate">{selectedKyc.email}</p>
                  </div>
                </div>

                {/* High-Resolution Document Preview Cards */}
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-3">
                    Submitted Identification Documents & Credentials
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Document 1: Aadhaar Card */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                          <FiFileText className="text-indigo-600" />
                          Government Aadhaar Card
                        </span>
                        <Badge className="bg-emerald-50 text-emerald-700 text-[9px]">Verified Govt OCR</Badge>
                      </div>
                      <div className="h-32 rounded-xl border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-center p-3 dark:border-white/10 dark:bg-neutral-900">
                        <FiShield className="h-8 w-8 text-indigo-500 mb-1" />
                        <span className="text-[11px] font-semibold text-slate-700 dark:text-neutral-300">
                          aadhaar_front_back_scan.pdf
                        </span>
                        <span className="text-[9px] text-slate-400">2.4 MB • High-Resolution Color Scan</span>
                      </div>
                    </div>

                    {/* Document 2: Trade License */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                          <FiShield className="text-violet-600" />
                          Master Trade License
                        </span>
                        <Badge className="bg-emerald-50 text-emerald-700 text-[9px]">Valid Council Cert</Badge>
                      </div>
                      <div className="h-32 rounded-xl border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-center p-3 dark:border-white/10 dark:bg-neutral-900">
                        <FiFileText className="h-8 w-8 text-violet-500 mb-1" />
                        <span className="text-[11px] font-semibold text-slate-700 dark:text-neutral-300">
                          plumbing_iti_certificate.pdf
                        </span>
                        <span className="text-[9px] text-slate-400">1.8 MB • Verified Issuer Seal</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rejection Form Box */}
                {showConfirmReject && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs dark:border-rose-500/20 dark:bg-rose-950/20">
                    <label className="block font-bold text-rose-950 dark:text-rose-200 mb-1">
                      Reason for Rejection (Will be sent via SMS to provider)
                    </label>
                    <textarea
                      rows={2}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g. Aadhaar card photo was blurred; address mismatch in Pune West zone..."
                      className="w-full rounded-xl border border-rose-300 bg-white p-2.5 outline-none text-slate-900 dark:border-rose-500/30 dark:bg-neutral-900 dark:text-white"
                    />

                    {/* Common reason chips */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        "Blurry Document Image",
                        "Address mismatch",
                        "Expired Trade License",
                        "Name mismatch with PAN",
                      ].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setRejectReason(tag)}
                          className="rounded-md bg-white border border-rose-200 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-neutral-800 dark:border-rose-500/30 dark:text-rose-300"
                        >
                          + {tag}
                        </button>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowConfirmReject(false)}
                        className="h-8 text-xs"
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReject(selectedKyc.id)}
                        disabled={!rejectReason.trim()}
                        className="h-8 bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Confirm Rejection
                      </Button>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                {!showConfirmReject && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRequestResubmit(selectedKyc.id)}
                      className="h-9 rounded-xl text-xs font-semibold"
                    >
                      <FiRefreshCw className="mr-1.5 h-3.5 w-3.5" />
                      Request Resubmission
                    </Button>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowConfirmReject(true)}
                        className="h-9 rounded-xl border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30"
                      >
                        <FiXCircle className="mr-1.5 h-3.5 w-3.5" />
                        Reject Application
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(selectedKyc.id)}
                        className="h-9 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-700"
                      >
                        <FiCheckCircle className="mr-1.5 h-3.5 w-3.5" />
                        Approve & Activate Partner
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ) : (
              <div className="py-20 text-center text-slate-400">
                Select an applicant from the queue to inspect documents.
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
