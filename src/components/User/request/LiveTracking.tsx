"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowLeft,
  FiPhone,
  FiPhoneOff,
  FiMessageSquare,
  FiMapPin,
  FiShield,
  FiStar,
  FiCrosshair,
  FiZoomIn,
  FiZoomOut,
  FiMoreVertical,
  FiNavigation,
  FiClock,
  FiUser,
  FiCheckCircle,
  FiCheck,
  FiPlay,
  FiTool,
  FiSend,
  FiX,
  FiVolume2,
  FiMic,
  FiAlertCircle,
  FiChevronRight,
  FiActivity,
  FiAward
} from "react-icons/fi";
import { PROVIDERS } from "@/lib/providers-data";

export type TrackingStage =
  | "assigned"
  | "on_the_way"
  | "arrived"
  | "service_started"
  | "in_progress"
  | "completed";

interface TimelineStep {
  id: TrackingStage;
  label: string;
  timeStr: string;
  description: string;
}

const TIMELINE_STEPS: TimelineStep[] = [
  { id: "assigned", label: "Provider assigned", timeStr: "10:55 AM", description: "Technician accepted & preparing tools" },
  { id: "on_the_way", label: "On the way", timeStr: "11:02 AM", description: "En route via Baner Main Road" },
  { id: "arrived", label: "Arrived", timeStr: "11:14 AM", description: "Technician reached your doorstep" },
  { id: "service_started", label: "Service started", timeStr: "11:18 AM", description: "Safety protocol & diagnostics started" },
  { id: "in_progress", label: "Service in progress", timeStr: "11:28 AM", description: "Deep jet cleaning & gas test" },
  { id: "completed", label: "Completed", timeStr: "12:02 PM", description: "Testing finished & approved" },
];

const SERVICE_CHECKLIST = [
  { id: 1, title: "Diagnostic & Unit Inspection", desc: "Checking motor, airflow & compressor sound", doneStages: ["service_started", "in_progress", "completed"] },
  { id: 2, title: "Air Filter & Jet Wash Cleaning", desc: "Removing dirt & debris with eco-friendly cleanser", doneStages: ["in_progress", "completed"] },
  { id: 3, title: "Refrigerant & Gas Leakage Check", desc: "Pressure test & coil integrity confirmation", doneStages: ["in_progress", "completed"] },
  { id: 4, title: "Cooling Efficiency & Output Test", desc: "Verifying standard 16°C–24°C drop", doneStages: ["completed"] },
];

function LiveTrackingContent() {
  const router = useRouter();
  const params = useParams();
  const bookingId = (params?.id as string) || "SH4X2A9Z";

  const searchParams = useSearchParams();
  const providerId = searchParams.get("provider") || "p1";
  const provider = PROVIDERS.find((p) => p.id === providerId) || PROVIDERS[0];

  // Tracking Stages
  const [stage, setStage] = useState<TrackingStage>("on_the_way");

  // Call & Chat Modal State
  const [isCalling, setIsCalling] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "provider"; text: string; time: string }>>([
    { sender: "provider", text: "Hello! I am on my way with the AC service toolkit. Will arrive shortly.", time: "11:04 AM" },
    { sender: "user", text: "Great! Please ring flat 202 on the intercom at the main gate.", time: "11:06 AM" },
  ]);
  const [chatInput, setChatInput] = useState("");

  // Elapsed Service Timer (for in_progress)
  const [serviceElapsed, setServiceElapsed] = useState(1360); // 22 min 40 sec

  // Provider position simulation
  const [providerPos, setProviderPos] = useState({ top: 32, left: 28 });

  // Map view controls
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);

  // Active stage index
  const stageIndex = TIMELINE_STEPS.findIndex((s) => s.id === stage);

  // Call timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isCalling) {
      timer = setInterval(() => setCallDuration((prev) => prev + 1), 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [isCalling]);

  // Service timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (stage === "service_started" || stage === "in_progress") {
      interval = setInterval(() => setServiceElapsed((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [stage]);

  // Provider movement effect when on_the_way
  useEffect(() => {
    if (stage === "on_the_way") {
      const interval = setInterval(() => {
        setProviderPos((prev) => {
          const newTop = prev.top + (50 - prev.top) * 0.08;
          const newLeft = prev.left + (50 - prev.left) * 0.08;
          return { top: newTop, left: newLeft };
        });
      }, 2500);
      return () => clearInterval(interval);
    } else if (stage === "arrived" || stage === "service_started" || stage === "in_progress" || stage === "completed") {
      setProviderPos({ top: 50, left: 50 });
    } else {
      setProviderPos({ top: 28, left: 20 });
    }
  }, [stage]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg = { sender: "user" as const, text: chatInput.trim(), time: timeString };
    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput("");

    // Simulated reply after 1.5s
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "provider" as const,
          text: "Understood! Thanks for the update.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 1200);
  };

  // Next stage transition helper
  const advanceToNextStage = () => {
    if (stage === "assigned") setStage("on_the_way");
    else if (stage === "on_the_way") setStage("arrived");
    else if (stage === "arrived") setStage("service_started");
    else if (stage === "service_started") setStage("in_progress");
    else if (stage === "in_progress") setStage("completed");
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-900 flex flex-col relative overflow-hidden select-none">
      {/* ===================== MAP VIEW BACKGROUND ===================== */}
      <div className="absolute inset-0 z-0 bg-[#E5E9EC] overflow-hidden">
        {/* Map scaling container */}
        <motion.div
          className="absolute inset-0 w-full h-full"
          animate={{ scale: zoomLevel }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          {/* Subtle Grid and City Block Blueprint */}
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(#cfd8dc 2px, transparent 2px),
                linear-gradient(90deg, #cfd8dc 2px, transparent 2px)
              `,
              backgroundSize: "60px 60px",
            }}
          />

          {/* City Parks / Blocks Simulation */}
          <div className="absolute top-[18%] left-[10%] w-36 h-28 bg-emerald-100/60 rounded-3xl border border-emerald-200/50 pointer-events-none rotate-3" />
          <div className="absolute top-[42%] right-[8%] w-44 h-36 bg-blue-100/40 rounded-3xl border border-blue-200/50 pointer-events-none -rotate-6" />
          <div className="absolute bottom-[20%] left-[25%] w-52 h-32 bg-amber-100/40 rounded-3xl border border-amber-200/40 pointer-events-none" />

          {/* SVG Road Network & Navigation Route */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E3C56A" />
                <stop offset="100%" stopColor="#B8860B" />
              </linearGradient>
            </defs>

            {/* Base Roads */}
            <path d="M -80 220 Q 140 180 200 380 T 560 620" fill="none" stroke="#FFFFFF" strokeWidth="32" strokeLinecap="round" />
            <path d="M 120 -60 Q 220 240 180 500 T 320 860" fill="none" stroke="#FFFFFF" strokeWidth="28" strokeLinecap="round" />
            <path d="M 0 490 Q 240 510 460 380" fill="none" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />

            {/* Road borders for realism */}
            <path d="M -80 220 Q 140 180 200 380 T 560 620" fill="none" stroke="#CBD5E1" strokeWidth="34" strokeLinecap="round" opacity="0.4" />
            <path d="M 120 -60 Q 220 240 180 500 T 320 860" fill="none" stroke="#CBD5E1" strokeWidth="30" strokeLinecap="round" opacity="0.4" />

            {/* Active Route Dash Animation when on_the_way */}
            {(stage === "on_the_way" || stage === "assigned") && (
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
                d="M 120 220 Q 160 210 200 380 T 260 490"
                fill="none"
                stroke="url(#routeGradient)"
                strokeWidth="7"
                strokeDasharray="10 8"
                strokeLinecap="round"
                className="drop-shadow-lg"
              />
            )}
          </svg>

          {/* Customer Location Marker (Center target) */}
          <div className="absolute z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative flex items-center justify-center">
              {/* Radar pulse */}
              <div className="w-20 h-20 bg-[#E3C56A]/25 rounded-full animate-ping absolute" />
              <div className="w-12 h-12 bg-[#B8860B]/15 rounded-full absolute" />

              {/* Pin container */}
              <motion.div
                whileHover={{ scale: 1.15 }}
                className="w-10 h-10 bg-white rounded-2xl shadow-xl flex items-center justify-center border-2 border-[#B8860B] relative z-10"
              >
                <FiMapPin className="text-[#B8860B] fill-[#B8860B]" size={18} />
              </motion.div>

              {/* Destination Tag */}
              <div className="absolute -bottom-7 whitespace-nowrap bg-neutral-900 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md border border-neutral-700">
                You (Baner, Flat 202)
              </div>
            </div>
          </div>

          {/* Provider Marker */}
          <motion.div
            animate={{
              top: `${providerPos.top}%`,
              left: `${providerPos.left}%`,
            }}
            transition={{ type: "spring", stiffness: 45, damping: 14 }}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative flex items-center justify-center">
              {/* Provider Aura */}
              {stage === "on_the_way" && (
                <motion.div
                  animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0.1, 0.6] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                  className="w-20 h-20 bg-blue-500/25 rounded-full absolute"
                />
              )}

              {stage === "arrived" && (
                <motion.div
                  animate={{ scale: [1, 1.6, 1], opacity: [0.7, 0.1, 0.7] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                  className="w-20 h-20 bg-emerald-500/30 rounded-full absolute"
                />
              )}

              {/* Provider Card Bubble */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="w-12 h-12 bg-white rounded-full shadow-2xl p-0.5 border-2 border-neutral-900 relative z-10 cursor-pointer"
              >
                <div className={`w-full h-full rounded-full bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center text-white font-black text-sm`}>
                  {provider.initials}
                </div>

                {/* Status indicator on avatar */}
                <div
                  className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${
                    stage === "arrived"
                      ? "bg-emerald-500"
                      : stage === "on_the_way"
                      ? "bg-blue-500"
                      : stage === "service_started" || stage === "in_progress"
                      ? "bg-amber-500"
                      : "bg-neutral-500"
                  }`}
                >
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                </div>

                {/* Direction arrow badge */}
                {stage === "on_the_way" && (
                  <div className="absolute -bottom-2 -right-2 bg-neutral-900 text-white rounded-full p-1 shadow-md border border-white">
                    <FiNavigation className="text-[#E3C56A] fill-[#E3C56A] transform rotate-45" size={10} />
                  </div>
                )}
              </motion.div>

              {/* Provider Name Pill over marker */}
              <div className="absolute -top-7 whitespace-nowrap bg-white/95 backdrop-blur-sm text-neutral-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md border border-neutral-200 flex items-center gap-1">
                <span>{provider.name}</span>
                <span className="text-amber-500">★ {provider.rating}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* ===================== TOP HEADER & CONTROLS ===================== */}
      <div className="absolute top-0 left-0 right-0 z-30 p-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.back()}
            className="w-11 h-11 bg-white/95 backdrop-blur-md rounded-2xl shadow-md flex items-center justify-center text-neutral-800 hover:bg-white transition-colors border border-neutral-200/60"
            aria-label="Back"
          >
            <FiArrowLeft size={20} />
          </motion.button>

          {/* Active Booking Badge */}
          <motion.div
            initial={{ y: -15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl shadow-md flex items-center gap-2 border border-neutral-200/60"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#B8860B] animate-ping" />
            <div className="text-left">
              <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider leading-none">Live Tracking</p>
              <p className="text-xs font-black text-neutral-900">{bookingId}</p>
            </div>
          </motion.div>

          {/* Quick Progress Drawer Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}
            className={`w-11 h-11 bg-white/95 backdrop-blur-md rounded-2xl shadow-md flex items-center justify-center transition-colors border border-neutral-200/60 ${
              isTimelineExpanded ? "text-[#B8860B] border-[#B8860B]" : "text-neutral-800"
            }`}
            title="Toggle Full Timeline"
          >
            <FiActivity size={20} />
          </motion.button>
        </div>
      </div>

      {/* Floating Map Zoom & Center Controls */}
      <div className="absolute right-4 top-24 z-30 flex flex-col gap-2">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            setZoomLevel(1);
            setProviderPos({ top: 40, left: 40 });
          }}
          className="w-10 h-10 bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-neutral-200/60 flex items-center justify-center text-neutral-700 hover:text-neutral-900 hover:bg-white"
          title="Recenter Map"
        >
          <FiCrosshair size={18} />
        </motion.button>

        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-neutral-200/60 flex flex-col overflow-hidden">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.0))}
            className="w-10 h-10 flex items-center justify-center text-neutral-700 hover:bg-neutral-100/80 border-b border-neutral-200/60"
            title="Zoom In"
          >
            <FiZoomIn size={18} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.8))}
            className="w-10 h-10 flex items-center justify-center text-neutral-700 hover:bg-neutral-100/80"
            title="Zoom Out"
          >
            <FiZoomOut size={18} />
          </motion.button>
        </div>
      </div>

      {/* ===================== EXPANDABLE TIMELINE DRAWER ===================== */}
      <AnimatePresence>
        {isTimelineExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="absolute top-20 left-4 right-4 z-40 max-w-2xl mx-auto bg-white/95 backdrop-blur-xl rounded-3xl p-5 shadow-2xl border border-neutral-200 overflow-hidden"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-4">
              <div className="flex items-center gap-2">
                <FiActivity className="text-[#B8860B]" size={18} />
                <h3 className="font-bold text-neutral-900 text-sm">Service Progress Timeline</h3>
              </div>
              <button
                onClick={() => setIsTimelineExpanded(false)}
                className="w-7 h-7 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:text-neutral-900"
              >
                <FiX size={15} />
              </button>
            </div>

            {/* Vertical Detailed Timeline */}
            <div className="space-y-4">
              {TIMELINE_STEPS.map((step, idx) => {
                const isPast = idx < stageIndex;
                const isCurrent = idx === stageIndex;
                return (
                  <div key={step.id} className="flex items-start gap-3 relative">
                    {/* Node */}
                    <div className="relative flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isPast
                            ? "bg-emerald-500 text-white"
                            : isCurrent
                            ? "bg-[#E3C56A] text-neutral-900 ring-4 ring-[#E3C56A]/20 font-black animate-pulse"
                            : "bg-neutral-100 text-neutral-400 border border-neutral-200"
                        }`}
                      >
                        {isPast ? <FiCheck size={14} /> : idx + 1}
                      </div>
                      {idx < TIMELINE_STEPS.length - 1 && (
                        <div
                          className={`w-0.5 h-8 my-1 transition-colors ${
                            idx < stageIndex ? "bg-emerald-500" : "bg-neutral-200"
                          }`}
                        />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-1">
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-xs font-bold ${
                            isCurrent
                              ? "text-[#B8860B]"
                              : isPast
                              ? "text-neutral-900"
                              : "text-neutral-400"
                          }`}
                        >
                          {step.label}
                        </p>
                        <span className="text-[10px] text-neutral-400 font-medium">{step.timeStr}</span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-tight mt-0.5">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer to push bottom sheet to bottom */}
      <div className="flex-1" />

      {/* ===================== BOTTOM SHEET (MAIN ACTION PANEL) ===================== */}
      <motion.div
        layout
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 26, stiffness: 220 }}
        className="relative z-40 bg-white rounded-t-[36px] shadow-[0_-12px_40px_rgba(0,0,0,0.14)] pt-3 pb-6 px-4 md:px-6 max-w-2xl mx-auto w-full border-t border-neutral-200/50"
      >
        {/* Drag pill handle */}
        <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-4" />

        {/* ----------------- 1. DYNAMIC ETA & STATUS HEADER ----------------- */}
        <AnimatePresence mode="wait">
          {stage === "on_the_way" && (
            <motion.div
              key="eta-on-the-way"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between mb-4 bg-gradient-to-r from-[#FBF3DE] via-[#FFFDF5] to-amber-50 p-4 rounded-2xl border border-[#E3C56A]/30"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-wider text-[#B8860B] bg-[#E3C56A]/20 px-2 py-0.5 rounded-full">
                    Live ETA
                  </span>
                  <span className="text-xs text-neutral-500 font-semibold flex items-center gap-1">
                    <FiClock size={12} /> Est. arrival 11:15 AM
                  </span>
                </div>
                <h2 className="text-2xl font-black text-neutral-900 mt-1 tracking-tight">
                  Arriving in 12 min
                </h2>
                <p className="text-xs font-semibold text-neutral-500 mt-0.5 flex items-center gap-1.5">
                  <FiNavigation className="text-[#B8860B]" size={12} />
                  <span>2.4 km away</span>
                  <span className="text-neutral-300">•</span>
                  <span className="text-emerald-700 font-bold">Light traffic on route</span>
                </p>
              </div>

              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="w-14 h-14 rounded-2xl bg-[#E3C56A] text-[#96730B] flex items-center justify-center shadow-md shadow-[#E3C56A]/20 shrink-0"
              >
                <FiNavigation size={26} className="transform rotate-45" />
              </motion.div>
            </motion.div>
          )}

          {stage === "assigned" && (
            <motion.div
              key="eta-assigned"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between mb-4 bg-blue-50/80 p-4 rounded-2xl border border-blue-100"
            >
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                  Assigned
                </span>
                <h2 className="text-xl font-black text-neutral-900 mt-1">Provider Assigned</h2>
                <p className="text-xs text-neutral-600 mt-0.5">Technician preparing toolkit · ~20 min arrival</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center shrink-0">
                <FiTool size={22} />
              </div>
            </motion.div>
          )}

          {stage === "arrived" && (
            <motion.div
              key="eta-arrived"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between mb-4 bg-emerald-50 p-4 rounded-2xl border border-emerald-200"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-800 bg-emerald-200 px-2 py-0.5 rounded-full">
                    At Doorstep
                  </span>
                  <span className="text-xs text-emerald-700 font-semibold">Arrived at 11:14 AM</span>
                </div>
                <h2 className="text-2xl font-black text-emerald-950 mt-1 tracking-tight">
                  Your provider has arrived! 🔔
                </h2>
                <p className="text-xs font-medium text-emerald-800 mt-0.5">
                  Rajesh is at your entrance. Please confirm and start service.
                </p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0"
              >
                <FiCheckCircle size={28} />
              </motion.div>
            </motion.div>
          )}

          {(stage === "service_started" || stage === "in_progress") && (
            <motion.div
              key="eta-in-progress"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 bg-gradient-to-r from-neutral-900 to-neutral-800 text-white p-4 rounded-2xl shadow-lg border border-neutral-700"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Service In Progress
                  </span>
                </div>
                <span className="text-xs font-mono bg-white/10 px-2.5 py-1 rounded-full text-white/90">
                  Elapsed: {formatTimer(serviceElapsed)}
                </span>
              </div>

              <div className="flex items-end justify-between mt-2">
                <div>
                  <p className="text-xs text-neutral-400">Started at 11:18 AM</p>
                  <h3 className="text-lg font-black text-white mt-0.5">AC Diagnostics & Jet Cleaning</h3>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-neutral-400">Est. Completion</p>
                  <p className="text-sm font-bold text-[#E3C56A]">12:05 PM (~25m left)</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 w-full bg-white/15 h-2 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: "20%" }}
                  animate={{ width: stage === "in_progress" ? "65%" : "25%" }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-[#E3C56A] to-emerald-400 rounded-full"
                />
              </div>
            </motion.div>
          )}

          {stage === "completed" && (
            <motion.div
              key="eta-completed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between mb-4 bg-emerald-500 text-white p-4 rounded-2xl shadow-lg"
            >
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                  Job Completed
                </span>
                <h2 className="text-2xl font-black mt-1">Service Finished! 🎉</h2>
                <p className="text-xs text-emerald-100 mt-0.5">Completed at 12:02 PM · Duration: 44 mins</p>
              </div>
              <div className="w-12 h-12 bg-white text-emerald-600 rounded-2xl flex items-center justify-center font-bold">
                <FiAward size={26} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ----------------- 2. VISUAL PROGRESS TIMELINE (STEP BY STEP) ----------------- */}
        <div className="mb-4 bg-neutral-50 rounded-2xl p-3.5 border border-neutral-100">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              Service Flow
            </span>
            <span className="text-[11px] font-bold text-[#B8860B]">
              Step {stageIndex + 1} of {TIMELINE_STEPS.length}
            </span>
          </div>

          {/* Horizontal animated progress step bar */}
          <div className="relative flex items-center justify-between mt-2">
            {/* Connecting line */}
            <div className="absolute top-1/2 left-3 right-3 -translate-y-1/2 h-1 bg-neutral-200 z-0">
              <motion.div
                className="h-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B]"
                initial={{ width: "0%" }}
                animate={{ width: `${(stageIndex / (TIMELINE_STEPS.length - 1)) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            </div>

            {TIMELINE_STEPS.map((s, idx) => {
              const isPassed = idx < stageIndex;
              const isCurrent = idx === stageIndex;

              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setStage(s.id)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                      isPassed
                        ? "bg-emerald-500 text-white shadow-sm"
                        : isCurrent
                        ? "bg-[#E3C56A] text-neutral-900 ring-4 ring-[#E3C56A]/30 shadow-md font-black"
                        : "bg-white text-neutral-300 border border-neutral-200"
                    }`}
                  >
                    {isPassed ? (
                      <FiCheck size={12} strokeWidth={3} />
                    ) : (
                      <span className="text-[10px] font-bold">{idx + 1}</span>
                    )}
                  </motion.button>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-2 px-0.5 text-[10px] font-bold text-neutral-500">
            <span>Assigned</span>
            <span>On Way</span>
            <span>Arrived</span>
            <span>Started</span>
            <span>In Work</span>
            <span>Done</span>
          </div>
        </div>

        {/* ----------------- 3. PROVIDER PROFILE & VEHICLE CARD ----------------- */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm mb-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center text-white font-black text-xl shadow-md`}
              >
                {provider.initials}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-1 shadow-sm">
                <FiShield size={10} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-neutral-900 text-base leading-tight truncate">
                  {provider.name}
                </h3>
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-md">
                  ★ {provider.rating}
                </span>
              </div>
              <p className="text-xs text-neutral-500 truncate mt-0.5">{provider.specialty}</p>

              {/* Vehicle Pill */}
              <div className="flex items-center gap-2 mt-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded-lg border border-neutral-200/60">
                  <span>🏍️</span> MH 12 AB 1234
                </span>
                <span className="text-[11px] text-neutral-400 truncate">White Honda Activa</span>
              </div>
            </div>
          </div>
        </div>

        {/* ----------------- 4. SERVICE STARTED & PROGRESS CHECKLIST (Shown in active work stages) ----------------- */}
        {(stage === "service_started" || stage === "in_progress" || stage === "completed") && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mb-4 bg-neutral-50 rounded-2xl p-4 border border-neutral-200/80"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                <FiTool className="text-[#B8860B]" /> Standard Service Checklist
              </h4>
              <span className="text-[11px] font-semibold text-neutral-500">
                {stage === "completed" ? "4/4 Done" : stage === "in_progress" ? "3/4 In Progress" : "1/4 Started"}
              </span>
            </div>

            <div className="space-y-2">
              {SERVICE_CHECKLIST.map((item) => {
                const isItemDone = item.doneStages.includes(stage);
                return (
                  <div
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2 rounded-xl border transition-colors ${
                      isItemDone
                        ? "bg-white border-emerald-200/70 text-neutral-900"
                        : "bg-white/50 border-neutral-200/40 text-neutral-400"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isItemDone ? "bg-emerald-500 text-white" : "bg-neutral-200 text-neutral-400"
                      }`}
                    >
                      <FiCheck size={12} />
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${isItemDone ? "text-neutral-900" : "text-neutral-400"}`}>
                        {item.title}
                      </p>
                      <p className="text-[10px] text-neutral-500">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ----------------- 5. CALL & CHAT TACTILE BUTTONS & CTAs ----------------- */}
        <div className="space-y-3">
          {/* Main Action Call/Chat Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {/* CALL BUTTON with tactile animation */}
            <motion.button
              whileHover={{ scale: 1.02, translateY: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCalling(true)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white py-3.5 px-4 rounded-2xl font-bold text-sm shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2.5 transition-colors border border-emerald-400/40"
            >
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <FiPhone size={14} className="text-white" />
              </div>
              <span>Call Rajesh</span>
            </motion.button>

            {/* CHAT BUTTON with tactile animation */}
            <motion.button
              whileHover={{ scale: 1.02, translateY: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsChatOpen(true)}
              className="bg-neutral-900 hover:bg-black text-white py-3.5 px-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-center gap-2.5 transition-colors border border-neutral-800"
            >
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <FiMessageSquare size={14} className="text-white" />
              </div>
              <span>Chat with Rajesh</span>
            </motion.button>
          </div>

          {/* Contextual Primary Action CTA (e.g. Start Service or View Invoice) */}
          {stage === "arrived" && (
            <motion.button
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setStage("service_started")}
              className="w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] hover:brightness-105 text-white py-4 rounded-2xl font-black text-base shadow-xl flex items-center justify-center gap-2"
            >
              <FiPlay size={18} />
              <span>Confirm & Start Service</span>
            </motion.button>
          )}

          {stage === "service_started" && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setStage("in_progress")}
              className="w-full bg-[#E3C56A] text-[#96730B] py-3.5 rounded-2xl font-bold text-sm shadow-sm flex items-center justify-center gap-2"
            >
              <span>Advance to Active Work</span>
              <FiChevronRight size={16} />
            </motion.button>
          )}

          {stage === "in_progress" && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setStage("completed")}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-bold text-sm shadow-md flex items-center justify-center gap-2"
            >
              <FiCheckCircle size={16} />
              <span>Mark Service Completed</span>
            </motion.button>
          )}

          {stage === "completed" && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => router.push(`/request/booking/${bookingId}/completion`)}
              className="w-full bg-neutral-900 text-white py-4 rounded-2xl font-black text-base shadow-xl flex items-center justify-center gap-2"
            >
              <span>View Before/After, Bill & Pay</span>
              <FiChevronRight size={18} />
            </motion.button>
          )}

          {/* Interactive Stage Simulation Toolbar for Pair Programming & Demo */}
          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
              Quick State Simulator:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {TIMELINE_STEPS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStage(s.id)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                    stage === s.id
                      ? "bg-[#E3C56A] text-[#96730B] border-[#B8860B]/30"
                      : "bg-neutral-50 text-neutral-500 border-neutral-200 hover:bg-neutral-100"
                  }`}
                >
                  {s.label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ===================== CALL MODAL SIMULATION ===================== */}
      <AnimatePresence>
        {isCalling && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col justify-between p-8 text-white"
          >
            <div className="text-center pt-8">
              <span className="text-xs uppercase tracking-widest text-[#E3C56A] font-bold">Service Hub Voice Call</span>
              <h2 className="text-3xl font-black mt-2">{provider.name}</h2>
              <p className="text-sm text-neutral-400 mt-1">{provider.specialty}</p>
              <p className="text-sm font-mono text-emerald-400 mt-3 font-semibold">
                {callDuration === 0 ? "Connecting..." : `Connected (${formatTimer(callDuration)})`}
              </p>
            </div>

            {/* Provider Calling Avatar */}
            <div className="flex flex-col items-center justify-center my-auto">
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.8, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-36 h-36 bg-emerald-500/20 rounded-full absolute -top-4 -left-4"
                />
                <div
                  className={`w-28 h-28 rounded-full bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center text-white text-3xl font-black shadow-2xl border-4 border-white/20`}
                >
                  {provider.initials}
                </div>
              </div>

              {/* Sound waves graphic */}
              <div className="flex items-center gap-1.5 mt-8 h-8">
                {[12, 24, 32, 18, 28, 14, 30, 20].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [8, h, 8] }}
                    transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.1 }}
                    className="w-1.5 bg-[#E3C56A] rounded-full"
                  />
                ))}
              </div>
            </div>

            {/* In-Call Controls */}
            <div className="pb-8 space-y-6">
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-colors ${
                    isMuted ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                  title="Mute"
                >
                  <FiMic />
                </button>
                <button
                  onClick={() => setIsSpeaker(!isSpeaker)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-colors ${
                    isSpeaker ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                  title="Speaker"
                >
                  <FiVolume2 />
                </button>
              </div>

              {/* End Call Button */}
              <div className="flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsCalling(false)}
                  className="w-20 h-20 rounded-full bg-rose-500 hover:bg-rose-600 flex items-center justify-center text-3xl shadow-2xl shadow-rose-500/50"
                  title="End Call"
                >
                  <FiPhoneOff />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== CHAT DRAWER SIMULATION ===================== */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed inset-0 z-50 bg-white flex flex-col"
          >
            {/* Chat Header */}
            <div className="px-4 py-3 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/80">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="w-9 h-9 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-neutral-600"
                >
                  <FiArrowLeft size={18} />
                </button>
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center text-white font-bold text-sm`}
                >
                  {provider.initials}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 leading-none">{provider.name}</h3>
                  <span className="text-[11px] text-emerald-600 font-medium">Online · Active booking</span>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-200/60 flex items-center justify-center text-neutral-600"
              >
                <FiX size={16} />
              </button>
            </div>

            {/* Quick replies pills */}
            <div className="px-4 py-2 border-b border-neutral-100 flex gap-2 overflow-x-auto bg-white hide-scrollbar">
              {[
                "I am on 2nd floor",
                "Gate code is 402",
                "Please ring the bell",
                "How far are you?",
              ].map((text, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setChatMessages((prev) => [
                      ...prev,
                      {
                        sender: "user",
                        text,
                        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                      },
                    ]);
                  }}
                  className="text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors"
                >
                  {text}
                </button>
              ))}
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8FAFC]">
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      msg.sender === "user"
                        ? "bg-[#E3C56A] text-[#96730B] font-medium rounded-br-none"
                        : "bg-white text-neutral-900 border border-neutral-200/80 rounded-bl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-neutral-400 mt-1 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 border-t border-neutral-200 bg-white flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 bg-neutral-100 border border-neutral-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#E3C56A] transition-colors"
              />
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={handleSendMessage}
                className="w-11 h-11 bg-neutral-900 text-white rounded-2xl flex items-center justify-center hover:bg-black transition-colors"
              >
                <FiSend size={16} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function LiveTracking() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-100 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-neutral-900" />
        </div>
      }
    >
      <LiveTrackingContent />
    </Suspense>
  );
}
