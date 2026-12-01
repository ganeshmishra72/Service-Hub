"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiZap,
  FiCalendar,
  FiCheck,
  FiClock,
} from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { readFunnelParams, withFunnelParams } from "@/lib/funnel-params";

function ScheduleContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = readFunnelParams(searchParams);
  const serviceId = funnel.service || "";

  const [requestType, setRequestType] = useState<"now" | "later">("now");
  const [selectedNowSlot, setSelectedNowSlot] = useState("Now");
  
  // Later slot selection
  const [selectedDate, setSelectedDate] = useState(0); // index 0-6
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");

  const nowSlots = ["Now", "In 15 min", "In 30 min", "In 1 hour"];
  
  const dates = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      name: d.toLocaleDateString("en-US", { weekday: "short" }),
      date: d.getDate(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
      full: d,
    };
  });

  const timeSlots = [
    { time: "08:00 AM", booked: false },
    { time: "09:00 AM", booked: true },
    { time: "10:00 AM", booked: false },
    { time: "11:00 AM", booked: false },
    { time: "12:00 PM", booked: true },
    { time: "02:00 PM", booked: false },
    { time: "03:00 PM", booked: false },
    { time: "04:00 PM", booked: true },
    { time: "05:00 PM", booked: false },
    { time: "06:00 PM", booked: false },
  ];

  const parseTimeSlot = (slot: string): { hours: number; minutes: number } | null => {
    const match = slot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridiem = match[3].toUpperCase();
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    return { hours, minutes };
  };

  const NOW_OFFSET_MINUTES: Record<string, number> = {
    Now: 0,
    "In 15 min": 15,
    "In 30 min": 30,
    "In 1 hour": 60,
  };

  const computeScheduledAt = (): string => {
    if (requestType === "now") {
      const at = new Date(Date.now() + (NOW_OFFSET_MINUTES[selectedNowSlot] ?? 0) * 60000);
      return at.toISOString();
    }
    const day = dates[selectedDate]?.full ?? new Date();
    const parsed = parseTimeSlot(selectedTimeSlot);
    const at = new Date(day);
    if (parsed) {
      at.setHours(parsed.hours, parsed.minutes, 0, 0);
    }
    return at.toISOString();
  };

  const handleContinue = () => {
    router.push(
      withFunnelParams("/request/summary", funnel, { scheduledAt: computeScheduledAt() })
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto flex flex-col min-h-screen relative pb-32">
        <FlowHeader title="When do you need it?" step={6} totalSteps={7} />

        <div className="flex-1 px-4 pt-6 flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            {/* Request Now Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setRequestType("now")}
              className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all h-28 flex flex-col justify-center ${
                requestType === "now"
                  ? "border-green-500 bg-green-50/50"
                  : "border-gray-200 hover:border-green-200"
              }`}
            >
              {requestType === "now" && (
                <div className="absolute top-3 right-3 text-green-500 bg-green-100 p-1 rounded-full">
                  <FiCheck size={14} />
                </div>
              )}
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`p-2 rounded-xl ${
                    requestType === "now"
                      ? "bg-green-100 text-green-600"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <FiZap size={20} />
                </div>
                <h3 className="font-semibold text-gray-900">Request Now</h3>
              </div>
              <p className="text-xs text-gray-500 pl-[44px]">
                Available technicians will respond
              </p>
            </motion.div>

            {/* Schedule Later Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              onClick={() => setRequestType("later")}
              className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all h-28 flex flex-col justify-center ${
                requestType === "later"
                  ? "border-[#E3C56A] bg-[#FBF3DE]/50"
                  : "border-gray-200 hover:border-[#FBF3DE]"
              }`}
            >
              {requestType === "later" && (
                <div className="absolute top-3 right-3 text-[#B8860B] bg-[#FBF3DE] p-1 rounded-full">
                  <FiCheck size={14} />
                </div>
              )}
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`p-2 rounded-xl ${
                    requestType === "later"
                      ? "bg-[#FBF3DE] text-[#B8860B]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <FiCalendar size={20} />
                </div>
                <h3 className="font-semibold text-gray-900">Schedule Later</h3>
              </div>
              <p className="text-xs text-gray-500 pl-[44px]">
                Pick a date & time slot
              </p>
            </motion.div>
          </div>

          <AnimatePresence mode="wait">
            {requestType === "now" && (
              <motion.div
                key="now"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                  <div className="flex items-center gap-3 mb-4 text-green-700">
                    <FiClock size={20} />
                    <span className="font-medium">30–60 min estimated arrival</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {nowSlots.map((slot) => (
                      <button
                        key={slot}
                        onClick={() => setSelectedNowSlot(slot)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                          selectedNowSlot === slot
                            ? "bg-green-600 text-white"
                            : "bg-white text-gray-600 border border-green-200 hover:bg-green-100"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {requestType === "later" && (
              <motion.div
                key="later"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden flex flex-col gap-6"
              >
                {/* Date Picker */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Select Date</h4>
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    {dates.map((d, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(i)}
                        className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-xl border transition-colors ${
                          selectedDate === i
                            ? "bg-[#E3C56A] border-[#E3C56A] text-white"
                            : "border-gray-200 bg-white text-gray-600 hover:border-[#E3C56A]"
                        }`}
                      >
                        <span className="text-xs font-medium uppercase mb-1">{d.name}</span>
                        <span className="text-xl font-bold">{d.date}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slots */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Select Time</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {timeSlots.map((slot, i) => (
                      <button
                        key={i}
                        disabled={slot.booked}
                        onClick={() => setSelectedTimeSlot(slot.time)}
                        className={`py-3 rounded-xl text-sm font-medium transition-colors ${
                          slot.booked
                            ? "bg-gray-100 text-gray-400 line-through cursor-not-allowed border border-gray-200"
                            : selectedTimeSlot === slot.time
                            ? "bg-[#E3C56A] text-white border border-[#E3C56A]"
                            : "bg-white text-gray-700 border border-gray-200 hover:border-[#E3C56A]"
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedTimeSlot && (
                  <div className="bg-[#FBF3DE] text-[#96730B] px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center">
                    Selected: {dates[selectedDate].name}, {dates[selectedDate].month} {dates[selectedDate].date} at {selectedTimeSlot}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="max-w-3xl mx-auto flex gap-4">
            <button
              onClick={() => router.back()}
              className="px-6 py-3 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleContinue}
              disabled={requestType === "later" && !selectedTimeSlot}
              className="flex-1 bg-[#E3C56A] hover:bg-[#B8860B] text-white py-3 rounded-xl font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Summary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Schedule() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white"></div>}>
      <ScheduleContent />
    </Suspense>
  );
}
