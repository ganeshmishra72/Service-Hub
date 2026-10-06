// components/Provider/JobExecution/ArrivedSection.tsx
"use client";

import { motion } from "motion/react";
import {
  FiCheckCircle,
  FiPhone,
  FiMessageSquare,
  FiPlay,
  FiMapPin,
  FiUser,
  FiStar,
  FiClock,
  FiShield,
  FiAlertTriangle,
  FiArrowLeft,
  FiCheck,
  FiHelpCircle,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ExecutionJob } from "@/types/jobExecution";

interface ArrivedSectionProps {
  job: ExecutionJob;
  onStartService: () => void;
  onOpenCall: () => void;
  onOpenChat: () => void;
  onBackToNavigation: () => void;
}

export default function ArrivedSection({
  job,
  onStartService,
  onOpenCall,
  onOpenChat,
  onBackToNavigation,
}: ArrivedSectionProps) {
  const arrivalTime = job.schedule.actualArrivalTime || "Just now";

  return (
    <div className="flex flex-col gap-6">
      {/* Prominent Arrival Banner */}
      <Card className="overflow-hidden rounded-3xl border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/90 p-6 shadow-xl shadow-emerald-500/10 backdrop-blur-xl sm:p-8 dark:border-emerald-500/20 dark:from-emerald-950/20 dark:via-neutral-900/80 dark:to-teal-950/20 dark:shadow-black/20">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 350, damping: 20 }}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/30 sm:h-20 sm:w-20"
          >
            <FiCheckCircle className="h-10 w-10 sm:h-12 sm:w-12" />
          </motion.div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <Badge className="bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Location Verified
              </Badge>
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Arrived at {arrivalTime}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-neutral-50 sm:text-3xl">
              Arrived at customer location
            </h1>
            <p className="max-w-xl text-sm text-slate-600 dark:text-neutral-300">
              You are within 50 meters of the customer&apos;s doorstep. Please contact the
              customer if needed and proceed to start service.
            </p>
          </div>
        </div>

        {/* 3 Core Required Actions in Large Highlighted Row */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {/* Action 1: Start service */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="order-1 sm:order-1"
          >
            <Button
              onClick={onStartService}
              className="h-14 w-full gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-base font-bold text-white shadow-xl shadow-indigo-600/30 hover:from-indigo-500 hover:to-violet-500"
            >
              <FiPlay className="h-5 w-5 fill-current" />
              Start Service
            </Button>
          </motion.div>

          {/* Action 2: Call customer */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="order-2 sm:order-2"
          >
            <Button
              onClick={onOpenCall}
              variant="outline"
              className="h-14 w-full gap-2.5 rounded-2xl border-2 border-emerald-200 bg-white text-base font-bold text-emerald-700 shadow-sm hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-neutral-900 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
            >
              <FiPhone className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              Call Customer
            </Button>
          </motion.div>

          {/* Action 3: Chat customer */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="order-3 sm:order-3"
          >
            <Button
              onClick={onOpenChat}
              variant="outline"
              className="h-14 w-full gap-2.5 rounded-2xl border-2 border-indigo-200 bg-white text-base font-bold text-indigo-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-neutral-900 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
            >
              <FiMessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Chat Customer
            </Button>
          </motion.div>
        </div>
      </Card>

      {/* Customer Verification & Info Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Customer Profile Card */}
        <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiUser className="h-4 w-4 text-indigo-500" />
              Customer Details
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <FiStar className="h-3.5 w-3.5 fill-current" />
              {job.customer.rating} Rating
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 text-lg font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {job.customer.name.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-50">
                {job.customer.name}
              </h3>
              <p className="text-sm font-medium text-slate-600 dark:text-neutral-300">
                {job.customer.phone}
              </p>
              <p className="text-xs text-slate-400 dark:text-neutral-500">
                Member since {job.customer.memberSince} • {job.customer.totalBookings} past bookings
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-2xl bg-slate-50 p-4 text-sm dark:bg-white/[0.03]">
            <div className="flex items-start gap-2.5">
              <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <div>
                <p className="font-semibold text-slate-800 dark:text-neutral-200">
                  {job.customerLocation.address}
                </p>
                {job.customerLocation.landmark && (
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Landmark: {job.customerLocation.landmark}
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Arrival Checklist & Instructions */}
        <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiShield className="h-4 w-4 text-emerald-500" />
              Arrival Guidelines
            </span>
            <Badge variant="outline" className="text-xs">
              Doorstep Protocol
            </Badge>
          </div>

          <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-neutral-300">
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <FiCheck className="h-3 w-3" />
              </span>
              <span>Put on clean shoe covers before entering the premises</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <FiCheck className="h-3 w-3" />
              </span>
              <span>Wear your ServiceHub ID card badge clearly visible</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <FiCheck className="h-3 w-3" />
              </span>
              <span>Take mandatory <strong>Before service</strong> photos of the equipment</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <FiCheck className="h-3 w-3" />
              </span>
              <span>Discuss problem inspection findings with customer before opening parts</span>
            </li>
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/5">
            <button
              type="button"
              onClick={onBackToNavigation}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              <FiArrowLeft className="h-3.5 w-3.5" />
              Back to navigation
            </button>
            <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-neutral-500">
              <FiHelpCircle className="h-3.5 w-3.5" /> Customer not answering? Call helpline
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
