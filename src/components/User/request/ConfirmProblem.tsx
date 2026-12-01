"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { FlowHeader } from "./FlowHeader";
import { readFunnelParams, withFunnelParams } from "@/lib/funnel-params";
import { useFunnelService } from "@/hooks/ServiceHook";
import { getPendingProblemImage, getPendingProblemImageUrl } from "@/lib/problemImageStore";
import {
  FiEdit2,
  FiImage,
  FiVideo,
  FiCpu,
  FiArrowRight,
  FiAlertCircle,
  FiTool
} from "react-icons/fi";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1, 
    transition: { staggerChildren: 0.1 } 
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

function ConfirmProblemContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = readFunnelParams(searchParams);
  const { service: liveService } = useFunnelService(funnel.service);
  const serviceName = liveService?.name ?? "Selected service";
  const servicePrice = liveService ? `From ₹${liveService.basePrice}` : "Price on inspection";

  const handleConfirm = () => {
    router.push(withFunnelParams("/request/select-address", funnel));
  };

  const handleBack = () => {
    router.back();
  };

  const mockMedia = [
    { type: "image", name: "IMG_0192.jpg", icon: FiImage, color: "bg-blue-100 text-blue-600" },
    { type: "video", name: "VID_2023.mp4", icon: FiVideo, color: "bg-purple-100 text-purple-600" },
    { type: "image", name: "IMG_0193.jpg", icon: FiImage, color: "bg-blue-100 text-blue-600" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto flex flex-col min-h-screen relative pb-24">
        <FlowHeader title="Confirm Problem" step={4} totalSteps={7} onBack={handleBack} />

        <motion.div 
          className="flex-1 px-4 py-6 space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Section 1: Selected Service */}
          <motion.section variants={itemVariants} className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Selected Service</h3>
            <div className="rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4 bg-gray-50/50">
              <div className="w-12 h-12 rounded-xl bg-[#FBF3DE] text-[#B8860B] flex items-center justify-center text-2xl shrink-0">
                {<FiTool className="h-5 w-5" />}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{serviceName}</h4>
                <p className="text-sm text-gray-500">{servicePrice}</p>
              </div>
              <button
                onClick={() => router.push("/request/select-service")}
                className="text-sm font-medium text-[#B8860B]"
              >
                Change
              </button>
            </div>
          </motion.section>

          {/* Section 2: Problem Description */}
          <motion.section variants={itemVariants} className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Problem Description</h3>
            </div>
            <div className="rounded-2xl border border-gray-100 shadow-sm p-5 bg-white">
              <p className="text-gray-700 text-sm leading-relaxed">
                {funnel.description || "Household service and inspection requested."}
              </p>
            </div>
          </motion.section>

          {/* Section 3: Uploaded Media */}
          <motion.section variants={itemVariants} className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Uploaded Media</h3>
              <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                {getPendingProblemImage() ? "1 photo analyzed by AI" : "Diagnostic inspection"}
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x hide-scrollbar">
              {getPendingProblemImageUrl() ? (
                <div className="snap-start shrink-0 rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white w-36 h-28 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getPendingProblemImageUrl()!}
                    alt="Problem attachment"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                    AI Analyzed
                  </span>
                </div>
              ) : (
                mockMedia.map((media, idx) => (
                  <div 
                    key={idx} 
                    className="snap-start shrink-0 w-32 rounded-2xl border border-gray-100 shadow-sm p-3 bg-white flex flex-col items-center justify-center gap-2"
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${media.color}`}>
                      <media.icon size={20} />
                    </div>
                    <span className="text-xs text-gray-500 truncate w-full text-center">
                      {media.name}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.section>

          {/* Section 4: AI Recommendation */}
          <motion.section variants={itemVariants} className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">AI Analysis</h3>
            <div className="rounded-2xl border border-[#E3C56A] bg-[#FBF3DE]/30 p-5 shadow-sm">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[#E3C56A]/20 text-[#B8860B] flex items-center justify-center shrink-0">
                  <FiCpu size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">
                    AI Detected: {funnel.aiProblem || serviceName}
                  </h4>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                      {funnel.aiConfidence || "88"}% confidence
                    </span>
                    <span className="text-xs font-medium bg-amber-100 text-amber-700 px-2 py-1 rounded-full uppercase">
                      {funnel.severity || "MEDIUM"} Priority
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E3C56A]/30">
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <FiAlertCircle className="text-[#B8860B]" />
                  Recommended Service:{" "}
                  <strong className="text-gray-900">
                    {funnel.aiServiceName || serviceName}
                  </strong>
                </p>
              </div>
            </div>
          </motion.section>

        </motion.div>

        {/* Bottom Sticky Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 max-w-3xl mx-auto z-10">
          <div className="flex gap-3">
            <button 
              onClick={handleBack}
              className="px-6 py-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white py-4 rounded-xl font-semibold shadow-md shadow-[#E3C56A]/20 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              Confirm & Select Address
              <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConfirmProblem() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading confirm details...</div>}>
      <ConfirmProblemContent />
    </Suspense>
  );
}
