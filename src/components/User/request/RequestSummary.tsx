"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  FiFileText,
  FiEdit2,
  FiPaperclip,
  FiCpu,
  FiHome,
  FiClock,
  FiUser,
  FiSearch,
} from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { readFunnelParams, withFunnelParams } from "@/lib/funnel-params";
import { useFunnelService } from "@/hooks/ServiceHook";

function RequestSummaryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = readFunnelParams(searchParams);
  const { service: liveService } = useFunnelService(funnel.service);
  const serviceName = liveService?.name ?? "Selected service";

  const handleEdit = (route: string) => {
    router.push(withFunnelParams(`/request/${route}`, funnel));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto flex flex-col min-h-screen relative pb-32">
        <FlowHeader title="Request Summary" step={7} totalSteps={7} />

        <div className="flex-1 px-4 pt-6 flex flex-col gap-6">
          {/* Top Hero Banner */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-[#B8860B] to-[#E3C56A] rounded-2xl p-5 text-white shadow-lg"
          >
            <div className="flex items-center gap-3 mb-2">
              <FiFileText size={24} />
              <h2 className="text-xl font-bold">Review your request before we find providers</h2>
            </div>
            <p className="text-white/90 text-sm">{serviceName}</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-4"
          >
            {/* 1. Service */}
            <motion.div variants={itemVariants} className="relative rounded-2xl border border-gray-200 p-4">
              <button onClick={() => handleEdit("service")} className="absolute top-4 right-4 text-gray-400 hover:text-[#E3C56A]">
                <FiEdit2 size={18} />
              </button>
              <div className="flex gap-3 items-start pr-8">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                  <FiFileText size={20} />
                </div>
                <div>
                  <h4 className="text-sm text-gray-500 font-medium">Service</h4>
                  <p className="font-semibold text-gray-900">{serviceName}</p>
                  <p className="text-sm text-gray-500">₹399 – ₹799</p>
                </div>
              </div>
            </motion.div>

            {/* 2. Problem */}
            <motion.div variants={itemVariants} className="relative rounded-2xl border border-gray-200 p-4">
              <button onClick={() => handleEdit("problem")} className="absolute top-4 right-4 text-gray-400 hover:text-[#E3C56A]">
                <FiEdit2 size={18} />
              </button>
              <div className="flex gap-3 items-start pr-8">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                  <FiFileText size={20} />
                </div>
                <div>
                  <h4 className="text-sm text-gray-500 font-medium">Problem Description</h4>
                  <p className="font-medium text-gray-900 text-sm mt-1 mb-2">
                    "My AC is not cooling properly, makes a loud noise when turned on."
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md inline-flex">
                    <FiPaperclip size={12} />
                    <span>3 files attached</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 3. AI Recommendation */}
            <motion.div variants={itemVariants} className="relative rounded-2xl border border-gray-200 p-4 bg-purple-50/50">
              <div className="flex gap-3 items-start">
                <div className="p-2 bg-purple-100 rounded-xl text-purple-600">
                  <FiCpu size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="text-sm text-purple-700 font-medium">AI Analysis</h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-red-100 text-red-600 rounded-full uppercase tracking-wide">High Priority</span>
                  </div>
                  <p className="font-semibold text-gray-900">AC compressor failure</p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-purple-600">
                    <span className="font-medium">87%</span>
                    <span>Confidence Match</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 4. Address */}
            <motion.div variants={itemVariants} className="relative rounded-2xl border border-gray-200 p-4">
              <button onClick={() => handleEdit("location")} className="absolute top-4 right-4 text-gray-400 hover:text-[#E3C56A]">
                <FiEdit2 size={18} />
              </button>
              <div className="flex gap-3 items-center pr-8">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                  <FiHome size={20} />
                </div>
                <div>
                  <h4 className="text-sm text-gray-500 font-medium">Address</h4>
                  <p className="font-semibold text-gray-900 text-sm mt-0.5">Flat 202, Sunrise Apartments, Baner, Pune</p>
                </div>
              </div>
            </motion.div>

            {/* 5. Date & Time */}
            <motion.div variants={itemVariants} className="relative rounded-2xl border border-gray-200 p-4">
              <button onClick={() => handleEdit("schedule")} className="absolute top-4 right-4 text-gray-400 hover:text-[#E3C56A]">
                <FiEdit2 size={18} />
              </button>
              <div className="flex gap-3 items-center pr-8">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                  <FiClock size={20} />
                </div>
                <div>
                  <h4 className="text-sm text-gray-500 font-medium">Date & Time</h4>
                  <p className="font-semibold text-gray-900 text-sm mt-0.5">Today - ASAP (30-60 min arrival)</p>
                </div>
              </div>
            </motion.div>

            {/* 6. Estimated Price */}
            <motion.div variants={itemVariants} className="relative rounded-2xl border border-gray-200 p-4">
              <div className="flex flex-col items-center justify-center text-center py-2">
                <h4 className="text-sm text-gray-500 font-medium mb-1">Estimated Price</h4>
                <div className="text-3xl font-bold text-gray-900 mb-2">₹399 – ₹799</div>
                <p className="text-xs text-gray-400">Final price after technician inspection</p>
              </div>
            </motion.div>
          </motion.div>

          <hr className="border-gray-100 my-2" />

          {/* Provider Match Preview */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex items-center justify-between"
          >
            <p className="text-sm font-medium text-gray-700 max-w-[200px]">
              We'll match you with 3–5 nearby verified providers
            </p>
            <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-400">
                  <FiUser size={18} />
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom Sticky CTA */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 pb-6 z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="max-w-3xl mx-auto flex flex-col items-center">
            <button
              onClick={() => router.push(withFunnelParams("/request/providers", funnel))}
              className="w-full relative overflow-hidden group bg-[#E3C56A] hover:bg-[#B8860B] text-white py-4 rounded-xl font-semibold text-lg transition-colors flex items-center justify-center gap-2"
            >
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />
              <FiSearch size={20} />
              Find Providers
            </button>
            <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
              ⏱ Typically matched in under 2 minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RequestSummary() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white"></div>}>
      <RequestSummaryContent />
    </Suspense>
  );
}
