// components/Provider/JobExecution/StartServiceSection.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  FiBriefcase,
  FiAlertCircle,
  FiClock,
  FiPackage,
  FiFileText,
  FiPlay,
  FiDollarSign,
  FiTag,
  FiUser,
  FiCheckCircle,
  FiTool,
  FiChevronRight,
  FiShield,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ExecutionJob } from "@/types/jobExecution";
import toast from "react-hot-toast";

interface StartServiceSectionProps {
  job: ExecutionJob;
  onConfirmStartService: (providerNotes: string) => void;
  onOpenCall: () => void;
  onOpenChat: () => void;
}

export default function StartServiceSection({
  job,
  onConfirmStartService,
  onOpenCall,
  onOpenChat,
}: StartServiceSectionProps) {
  const [notes, setNotes] = useState(job.providerNotes || "");
  const [agreedChecklist, setAgreedChecklist] = useState({
    siteInspected: true,
    powerDisconnected: true,
    customerExplained: true,
  });

  const currentTime = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleStartCTA = () => {
    toast.success("Service started! Timer is now running.");
    onConfirmStartService(notes);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:p-7 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <FiBriefcase className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-neutral-50 sm:text-2xl">
                  Service Readiness & Check-In
                </h1>
                <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  Ready to Start
                </Badge>
              </div>
              <p className="text-sm text-slate-500 dark:text-neutral-400">
                Review job details, customer problem, and inspection notes before starting.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-neutral-300">
              Booking ID: #{job.id.toUpperCase()}
            </span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Details & Customer Problem (7 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* 1. Service Details */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <FiTag className="h-4 w-4" />
                Service Details
              </h2>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                Base Fee: ₹{job.basePrice}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-neutral-50">
                  {job.serviceTitle}
                </h3>
                <p className="mt-1 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-neutral-400">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {job.category}
                  </span>
                  <span>• Standard Doorstep Execution</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-xs dark:bg-white/[0.03] sm:grid-cols-3">
                <div>
                  <span className="text-slate-400 dark:text-neutral-500">Customer</span>
                  <p className="mt-0.5 font-bold text-slate-800 dark:text-neutral-200">
                    {job.customer.name}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-neutral-500">Phone</span>
                  <p className="mt-0.5 font-bold text-slate-800 dark:text-neutral-200">
                    {job.customer.phone}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-neutral-500">Warranty</span>
                  <p className="mt-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                    30-Day Guarantee
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* 2. Customer Problem */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/5">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <FiAlertCircle className="h-4 w-4" />
                Customer Problem
              </h2>
              <Badge
                className={
                  job.customerProblem.urgency === "urgent"
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-neutral-300"
                }
              >
                {job.customerProblem.urgency} urgency
              </Badge>
            </div>

            <div className="mt-4 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-neutral-100">
                {job.customerProblem.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
                {job.customerProblem.description}
              </p>

              {job.customerProblem.customerProvidedPhotos &&
                job.customerProblem.customerProvidedPhotos.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-neutral-400">
                      Customer Attached Issue Photos:
                    </p>
                    <div className="flex gap-3">
                      {job.customerProblem.customerProvidedPhotos.map((photo, i) => (
                        <div
                          key={i}
                          className="relative h-20 w-28 overflow-hidden rounded-xl border border-slate-200 dark:border-white/10"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo}
                            alt="Customer problem attachment"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </Card>
        </div>

        {/* Right Column: Start Time, Materials Overview, Notes & CTA (5 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* 3. Start Time Card */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <FiClock className="h-4 w-4" />
              Start Time & Schedule
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-white/5 dark:bg-white/[0.03]">
                <span className="text-xs text-slate-400 dark:text-neutral-500">
                  Scheduled Slot
                </span>
                <p className="mt-1 text-base font-extrabold text-slate-800 dark:text-neutral-200">
                  {job.schedule.scheduledTime}
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5 dark:border-indigo-500/20 dark:bg-indigo-500/10">
                <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                  Actual Start Time
                </span>
                <p className="mt-1 text-base font-extrabold text-indigo-900 dark:text-indigo-200">
                  {currentTime} (Now)
                </p>
              </div>
            </div>
          </Card>

          {/* 4. Materials / Parts Preparation */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                <FiPackage className="h-4 w-4" />
                Materials & Parts Required
              </h2>
              <Badge variant="outline" className="text-xs">
                {job.materials.length} planned items
              </Badge>
            </div>

            <p className="mt-2 text-xs text-slate-500 dark:text-neutral-400">
              You can log extra spare parts, quantities, and prices anytime during service.
            </p>

            <div className="mt-3 divide-y divide-slate-100 rounded-2xl bg-slate-50 px-3.5 py-2 text-xs dark:divide-white/5 dark:bg-white/[0.03]">
              {job.materials.length === 0 ? (
                <p className="py-2 text-slate-400">No spare parts added yet.</p>
              ) : (
                job.materials.map((mat) => (
                  <div key={mat.id} className="flex items-center justify-between py-2">
                    <span className="font-medium text-slate-700 dark:text-neutral-300">
                      {mat.name} (x{mat.quantity})
                    </span>
                    <span className="font-bold text-slate-900 dark:text-neutral-100">
                      ₹{mat.total}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* 5. Notes */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-neutral-300">
              <FiFileText className="h-4 w-4 text-indigo-500" />
              Service & Inspection Notes
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
              Record pre-work observations, initial condition, or customer requests:
            </p>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="E.g., Inspected machine, filter casing slightly cracked, customer agreed to filter replacement..."
              rows={3}
              className="mt-3 w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </Card>

          {/* 6. Start Service CTA */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={handleStartCTA}
              className="h-16 w-full gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 text-lg font-bold text-white shadow-xl shadow-indigo-600/30 hover:from-indigo-500 hover:to-violet-500"
            >
              <FiPlay className="h-6 w-6 fill-current" />
              START SERVICE NOW
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
