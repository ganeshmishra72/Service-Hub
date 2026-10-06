// components/Provider/JobExecution/NavigationSection.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  FiCompass,
  FiCornerUpRight,
  FiExternalLink,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiMessageSquare,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiCopy,
  FiCheck,
  FiCrosshair,
  FiActivity,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ExecutionJob } from "@/types/jobExecution";
import toast from "react-hot-toast";

interface NavigationSectionProps {
  job: ExecutionJob;
  onMarkArrived: () => void;
  onOpenCall: () => void;
  onOpenChat: () => void;
}

export default function NavigationSection({
  job,
  onMarkArrived,
  onOpenCall,
  onOpenChat,
}: NavigationSectionProps) {
  const [copied, setCopied] = useState(false);
  const [simulatingNav, setSimulatingNav] = useState(false);
  const [simulatedEta, setSimulatedEta] = useState(job.navigation.eta);
  const [simulatedDistance, setSimulatedDistance] = useState(job.navigation.distance);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `${job.customerLocation.address}, ${job.customerLocation.city}`
      );
      setCopied(true);
      toast.success("Customer address copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy address");
    }
  };

  const openGoogleMaps = () => {
    const { lat, lng } = job.customerLocation.coordinates;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSimulateApproaching = () => {
    setSimulatingNav(true);
    toast.success("Approaching customer destination...");
    setTimeout(() => {
      setSimulatedDistance("0.3 km");
      setSimulatedEta("1 min");
    }, 1200);
    setTimeout(() => {
      setSimulatedDistance("0.0 km");
      setSimulatedEta("Arrived");
      setSimulatingNav(false);
      onMarkArrived();
      toast.success("You have arrived at the customer location!");
    }, 2800);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner: Navigation in Progress */}
      <Card className="overflow-hidden rounded-3xl border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:p-7 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <FiNavigation className="h-6 w-6 animate-pulse" />
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-neutral-900" />
              </span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-neutral-50 sm:text-2xl">
                  En Route to Customer
                </h2>
                <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100 dark:bg-sky-500/20 dark:text-sky-300">
                  Live Navigation
                </Badge>
              </div>
              <p className="text-sm text-slate-500 dark:text-neutral-400">
                Turn-by-turn guidance active • GPS updating every 3s
              </p>
            </div>
          </div>

          {/* Quick Contact Buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onOpenCall}
              className="h-11 gap-2 rounded-xl border-slate-200 px-4 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/5"
            >
              <FiPhone className="h-4 w-4 text-emerald-500" />
              <span>Call</span>
            </Button>
            <Button
              variant="outline"
              onClick={onOpenChat}
              className="h-11 gap-2 rounded-xl border-slate-200 px-4 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/5"
            >
              <FiMessageSquare className="h-4 w-4 text-indigo-500" />
              <span>Chat</span>
            </Button>
          </div>
        </div>

        {/* Live Distance & ETA Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiClock className="h-4 w-4 text-indigo-500" />
              Estimated ETA
            </div>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-neutral-100">
              {simulatedEta}
            </p>
            <span className="text-xs text-emerald-600 dark:text-emerald-400">
              On scheduled time
            </span>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiCompass className="h-4 w-4 text-violet-500" />
              Distance
            </div>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-neutral-100">
              {simulatedDistance}
            </p>
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              Fastest route selected
            </span>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiActivity className="h-4 w-4 text-amber-500" />
              Traffic Condition
            </div>
            <p className="mt-1 text-xl font-bold capitalize text-slate-900 dark:text-neutral-100">
              {job.navigation.trafficCondition}
            </p>
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Normal road conditions
            </span>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <FiCrosshair className="h-4 w-4 text-emerald-500" />
              GPS Accuracy
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-neutral-100">
              {job.providerLocation.accuracy}
            </p>
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              {job.providerLocation.lastUpdated}
            </span>
          </div>
        </div>

        {/* Turn-by-turn banner */}
        <div className="mt-4 flex items-center gap-3.5 rounded-2xl bg-indigo-600 px-4 py-3 text-white shadow-md shadow-indigo-600/20">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <FiCornerUpRight className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
              Next Turn
            </p>
            <p className="truncate text-sm font-semibold sm:text-base">
              {job.navigation.nextTurnInstruction}
            </p>
          </div>
        </div>
      </Card>

      {/* Main Grid: Interactive Map + Locations Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Map Visualizer (7 cols) */}
        <Card className="overflow-hidden rounded-3xl border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-xl lg:col-span-7 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 dark:text-neutral-100">
                Route Map Overview
              </h3>
              <Badge variant="outline" className="text-xs">
                Turn-by-turn active
              </Badge>
            </div>
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              Destination: {job.customerLocation.city}
            </span>
          </div>

          {/* Styled Graphical Map Component */}
          <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-80 dark:border-white/10 dark:bg-neutral-950">
            {/* Map Grid Pattern */}
            <div
              className="absolute inset-0 opacity-40 dark:opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(#6366f1 1px, transparent 1px), radial-gradient(#6366f1 1px, transparent 1px)",
                backgroundSize: "28px 28px",
                backgroundPosition: "0 0, 14px 14px",
              }}
            />

            {/* Stylized road paths */}
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 500 300"
              preserveAspectRatio="none"
            >
              {/* Secondary roads */}
              <path
                d="M 50,280 Q 150,240 220,180 T 450,140"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-slate-200 dark:text-neutral-800"
              />
              <path
                d="M 120,20 Q 200,80 300,120 T 480,260"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-200 dark:text-neutral-800"
              />

              {/* Active Route Line */}
              <path
                d="M 90,230 C 170,220 220,170 300,150 S 390,90 420,70"
                fill="none"
                stroke="url(#routeGradient)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="6 8"
                className="animate-[dash_20s_linear_infinite]"
              />

              <defs>
                <linearGradient id="routeGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>

            {/* Provider Pin (Origin) */}
            <div className="absolute bottom-14 left-16 -translate-x-1/2 -translate-y-1/2">
              <div className="relative flex flex-col items-center">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-xl dark:border-neutral-900">
                  <FiNavigation className="h-4 w-4 -rotate-45" />
                  <span className="absolute -inset-1 animate-ping rounded-full bg-indigo-500 opacity-40" />
                </span>
                <span className="mt-1 rounded-md bg-indigo-900/90 px-2 py-0.5 text-[11px] font-bold text-white shadow-md backdrop-blur">
                  You (Provider)
                </span>
              </div>
            </div>

            {/* Customer Pin (Destination) */}
            <div className="absolute right-14 top-14 -translate-x-1/2 -translate-y-1/2">
              <div className="relative flex flex-col items-center">
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-white shadow-2xl dark:border-neutral-900"
                >
                  <FiMapPin className="h-6 w-6" />
                </motion.div>
                <span className="mt-1 rounded-md bg-rose-950/90 px-2 py-0.5 text-[11px] font-bold text-white shadow-md backdrop-blur">
                  Customer Destination
                </span>
              </div>
            </div>

            {/* Floating Map Controls */}
            <div className="absolute bottom-3 right-3 flex flex-col gap-1.5 rounded-xl bg-white/90 p-1.5 shadow-md backdrop-blur dark:bg-neutral-900/90">
              <button
                type="button"
                onClick={openGoogleMaps}
                title="Open external map"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 dark:text-neutral-200 dark:hover:bg-white/10"
              >
                <FiExternalLink className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => toast.success("Centering to provider location...")}
                title="Center on me"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 dark:text-neutral-200 dark:hover:bg-white/10"
              >
                <FiCrosshair className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Navigation CTAs */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={openGoogleMaps}
              className="h-13 flex-1 gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-base font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-violet-500"
            >
              <FiNavigation className="h-5 w-5" />
              Start Navigation in Google Maps
              <FiExternalLink className="h-4 w-4 opacity-70" />
            </Button>

            <Button
              variant="outline"
              disabled={simulatingNav}
              onClick={handleSimulateApproaching}
              className="h-13 gap-2 rounded-2xl border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/5"
            >
              {simulatingNav ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                  Simulating Arrival...
                </>
              ) : (
                <>
                  <FiCompass className="h-4 w-4 text-indigo-500" />
                  Simulate Driving
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Location Details Column (5 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Customer Location Card */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:p-6 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <FiMapPin className="h-4 w-4" />
                Customer Location
              </span>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="flex items-center gap-1 text-xs text-slate-500 transition hover:text-indigo-600 dark:text-neutral-400 dark:hover:text-indigo-400"
              >
                {copied ? (
                  <>
                    <FiCheck className="h-3.5 w-3.5 text-emerald-500" /> Copied
                  </>
                ) : (
                  <>
                    <FiCopy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>

            <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-neutral-100 sm:text-lg">
              {job.customer.name}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
              {job.customerLocation.address}
            </p>
            {job.customerLocation.landmark && (
              <p className="mt-2 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-neutral-300">
                Landmark: {job.customerLocation.landmark}
              </p>
            )}
            <p className="mt-1 text-xs text-slate-400 dark:text-neutral-500">
              City: {job.customerLocation.city}
            </p>
          </Card>

          {/* Provider Current Location Card */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:p-6 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <FiCrosshair className="h-4 w-4" />
                Provider Current Location
              </span>
              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300">
                GPS Active
              </Badge>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-neutral-200">
              {job.providerLocation.address}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
              {job.providerLocation.city}
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-white/5 dark:text-neutral-400">
              <span>Lat: {job.providerLocation.coordinates.lat.toFixed(4)}° N</span>
              <span>Lng: {job.providerLocation.coordinates.lng.toFixed(4)}° E</span>
            </div>
          </Card>

          {/* Big "Mark Arrived" Transition Button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={onMarkArrived}
              className="h-14 w-full gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-base font-bold tracking-wide text-white shadow-xl shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-500"
            >
              <FiCheckCircle className="h-5 w-5" />
              I Have Arrived at Customer Location
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
