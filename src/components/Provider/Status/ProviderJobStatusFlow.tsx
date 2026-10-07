// components/Provider/Status/ProviderJobStatusFlow.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiClock,
  FiInfo,
  FiPlay,
  FiRefreshCw,
  FiShield,
  FiUser,
} from "react-icons/fi";
import {
  PROVIDER_STATUS_FLOW,
  ProviderJobStatusKey,
  StatusStepInfo,
  getStatusInfo,
  getStatusStepIndex,
} from "@/types/providerStatus";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ProviderJobStatusFlowProps {
  currentStatus?: ProviderJobStatusKey;
  onStatusChange?: (newStatus: ProviderJobStatusKey) => void;
  interactive?: boolean;
  compact?: boolean;
  jobData?: {
    id: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    serviceName: string;
    price: string;
  };
}

export default function ProviderJobStatusFlow({
  currentStatus = "SERVICE_STARTED",
  onStatusChange,
  interactive = true,
  compact = false,
  jobData = {
    id: "JOB-2026-8942",
    customerName: "Vikram Malhotra",
    customerPhone: "+91 98230 19482",
    customerAddress: "Flat 402, Marvel Orchid, Hinjewadi Phase 1, Pune",
    serviceName: "AC Deep Clean & Jet Pump Service",
    price: "₹1,850",
  },
}: ProviderJobStatusFlowProps) {
  const [activeKey, setActiveKey] = useState<ProviderJobStatusKey>(currentStatus);
  const [completedNotes, setCompletedNotes] = useState<Record<string, string>>({
    NEW_REQUEST: "Received at 10:15 AM via High-Priority Match",
    ACCEPTED: "Accepted at 10:17 AM (Response time: 42s)",
    ON_THE_WAY: "Dispatched at 10:22 AM via Hinjewadi Flyover",
    ARRIVED: "Checked-in at 10:32 AM with security gate pass",
    SERVICE_STARTED: "Started at 10:38 AM - Indoor AC unit opened",
  });

  const currentIndex = getStatusStepIndex(activeKey);
  const currentStep = getStatusInfo(activeKey);

  const handleSetStatus = (key: ProviderJobStatusKey) => {
    setActiveKey(key);
    onStatusChange?.(key);
  };

  const handleNext = () => {
    if (currentIndex < PROVIDER_STATUS_FLOW.length - 1) {
      const nextKey = PROVIDER_STATUS_FLOW[currentIndex + 1].key;
      handleSetStatus(nextKey);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prevKey = PROVIDER_STATUS_FLOW[currentIndex - 1].key;
      handleSetStatus(prevKey);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with status badge & job summary */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center dark:border-white/10 dark:bg-neutral-900/80">
        <div className="flex items-center gap-3.5">
          <motion.div
            key={activeKey}
            initial={{ scale: 0.8, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 20 }}
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${currentStep.colorScheme.gradient} text-white shadow-md`}
          >
            {React.createElement(currentStep.icon, { className: "h-6 w-6" })}
          </motion.div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Job #{jobData.id}
              </span>
              <Badge className={currentStep.colorScheme.badgeClass}>
                Step {currentStep.stepNumber} of 9: {currentStep.label}
              </Badge>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-neutral-100 sm:text-lg">
              {jobData.serviceName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Customer: <strong className="text-slate-700 dark:text-neutral-200">{jobData.customerName}</strong> • {jobData.customerAddress}
            </p>
          </div>
        </div>

        {interactive && (
          <div className="flex items-center gap-2 self-end sm:self-center">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              aria-label="Previous job status"
              className="h-9 rounded-xl border-slate-200 dark:border-white/10"
            >
              <FiArrowLeft className="mr-1.5 h-4 w-4" />
              Prev
            </Button>
            <Button
              size="sm"
              onClick={handleNext}
              disabled={currentIndex === PROVIDER_STATUS_FLOW.length - 1}
              aria-label="Advance job status"
              className="h-9 rounded-xl bg-indigo-600 font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Next Step
              <FiArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Horizontal Flow Stepper (Desktop / Tablet) */}
      <div className="hidden rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm backdrop-blur-sm lg:block dark:border-white/10 dark:bg-neutral-900/80">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
              Provider Lifecycle Progression
            </h4>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Complete standard 9-stage sequence from incoming lead to bank payout
            </p>
          </div>
          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {Math.round(((currentIndex + 1) / 9) * 100)}% Completed
          </span>
        </div>

        {/* Multi-step progress track */}
        <div className="relative pt-2">
          {/* Background gray line */}
          <div className="absolute left-6 right-6 top-[26px] h-1 rounded-full bg-slate-100 dark:bg-neutral-800" />
          
          {/* Animated active filled line */}
          <motion.div
            className="absolute left-6 top-[26px] h-1 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
            initial={false}
            animate={{
              width: `calc(${(currentIndex / 8) * 100}% - ${currentIndex === 0 ? 0 : 20}px)`,
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />

          <div className="relative flex justify-between">
            {PROVIDER_STATUS_FLOW.map((step, idx) => {
              const isPast = idx < currentIndex;
              const isCurrent = idx === currentIndex;
              const isFuture = idx > currentIndex;
              const StepIcon = step.icon;

              return (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => interactive && handleSetStatus(step.key)}
                  aria-label={`Jump to step ${step.stepNumber}: ${step.label}`}
                  className="group relative flex flex-col items-center focus:outline-none"
                >
                  <motion.div
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl font-semibold transition-all ${
                      isCurrent
                        ? "bg-gradient-to-br " +
                          step.colorScheme.gradient +
                          " text-white shadow-lg ring-4 ring-indigo-500/20 dark:ring-indigo-400/20"
                        : isPast
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-400 hover:border-slate-300 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-500"
                    }`}
                  >
                    {isPast ? (
                      <FiCheck className="h-4 w-4" />
                    ) : (
                      <StepIcon className="h-4 w-4" />
                    )}

                    {isCurrent && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-indigo-500" />
                      </span>
                    )}
                  </motion.div>

                  <div className="mt-2 text-center">
                    <p
                      className={`text-[11px] font-semibold whitespace-nowrap transition ${
                        isCurrent
                          ? "text-indigo-600 dark:text-indigo-400"
                          : isPast
                          ? "text-slate-800 dark:text-neutral-200"
                          : "text-slate-400 dark:text-neutral-500"
                      }`}
                    >
                      {step.shortLabel}
                    </p>
                    <p className="font-mono text-[9px] text-slate-400 dark:text-neutral-500">
                      {step.defaultTimestamp}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vertical Timeline & Step Details (Mobile, Tablet, and Detailed Card) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Stage Details Card */}
        <div className="lg:col-span-7">
          <Card className="h-full border border-slate-200/80 bg-white/90 p-6 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <span className={`h-3 w-3 rounded-full ${currentStep.colorScheme.dotColor} animate-pulse`} />
                <h4 className="text-base font-bold text-slate-900 dark:text-neutral-100">
                  Current Stage: {currentStep.label}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-neutral-400">
                <FiClock className="h-3.5 w-3.5" />
                <span>Recorded: {currentStep.defaultTimestamp}</span>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  Stage Description
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-neutral-300">
                  {currentStep.description}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  Live Log & Telemetry
                </p>
                <p className="mt-1 font-mono text-xs text-slate-600 dark:text-neutral-300">
                  {completedNotes[currentStep.key] || currentStep.defaultNote}
                </p>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  Available Operations
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentStep.allowedActions.map((action, i) => (
                    <Button
                      key={i}
                      size="sm"
                      variant={i === 0 ? "default" : "outline"}
                      onClick={() => handleNext()}
                      className={
                        i === 0
                          ? "rounded-xl bg-indigo-600 font-semibold text-white shadow-sm hover:bg-indigo-700 dark:bg-indigo-500"
                          : "rounded-xl border-slate-200 text-xs font-medium hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
                      }
                    >
                      {action}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Step-by-step Interactive Timeline List (Mobile & Inspector) */}
        <div className="lg:col-span-5">
          <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-900/80">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              Visual Status Timeline
            </h4>

            <div className="relative space-y-4">
              {/* Vertical connector line */}
              <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-slate-200 dark:bg-neutral-800" />

              {PROVIDER_STATUS_FLOW.map((step, idx) => {
                const isPast = idx < currentIndex;
                const isCurrent = idx === currentIndex;
                const isFuture = idx > currentIndex;
                const StepIcon = step.icon;

                return (
                  <motion.div
                    key={step.key}
                    onClick={() => interactive && handleSetStatus(step.key)}
                    whileHover={{ x: 3 }}
                    className={`relative flex cursor-pointer items-start gap-3 rounded-xl p-2 transition ${
                      isCurrent
                        ? "bg-indigo-50/80 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:ring-indigo-500/20"
                        : "hover:bg-slate-50 dark:hover:bg-white/5"
                    }`}
                  >
                    <div
                      className={`relative z-10 flex h-8 w-8 flex-none items-center justify-center rounded-xl text-xs font-bold transition-all ${
                        isCurrent
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                          : isPast
                          ? "bg-emerald-600 text-white"
                          : "border border-slate-200 bg-white text-slate-400 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-500"
                      }`}
                    >
                      {isPast ? <FiCheck className="h-3.5 w-3.5" /> : idx + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p
                          className={`text-xs font-bold truncate ${
                            isCurrent
                              ? "text-indigo-700 dark:text-indigo-300"
                              : isPast
                              ? "text-slate-800 dark:text-neutral-200"
                              : "text-slate-400 dark:text-neutral-500"
                          }`}
                        >
                          {step.label}
                        </p>
                        <span className="font-mono text-[10px] text-slate-400 dark:text-neutral-500">
                          {step.defaultTimestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-neutral-400">
                        {step.defaultNote}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
