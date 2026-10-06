"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { FlowHeader } from "./FlowHeader";
import { 
  FiNavigation, 
  FiMapPin, 
  FiPlus, 
  FiHome, 
  FiBriefcase, 
  FiCheckCircle, 
  FiArrowRight 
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

const MOCK_ADDRESSES = [
  { id: "1", label: "Home", text: "Flat 202, Sunrise Apartments, Baner, Pune 411045", icon: FiHome },
  { id: "2", label: "Work", text: "4th Floor, Tech Park, Hinjewadi Phase 1, Pune 411057", icon: FiBriefcase },
  { id: "3", label: "Other", text: "Shop 12, FC Road, Shivajinagar, Pune 411005", icon: FiMapPin },
];

function SelectAddressContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "";
  
  const [selectedId, setSelectedId] = useState("1");
  const [detecting, setDetecting] = useState(false);

  const handleContinue = () => {
    if (selectedId) {
      router.push(`/request/schedule?service=${serviceId}`);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleDetectLocation = () => {
    setDetecting(true);
    setTimeout(() => {
      setDetecting(false);
      alert("Location detected! (Mock)");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto flex flex-col min-h-screen relative pb-24">
        <FlowHeader title="Select Address" step={5} totalSteps={7} onBack={handleBack} />

        <motion.div 
          className="flex-1 px-4 py-6 space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Detect Location Button */}
          <motion.button 
            variants={itemVariants}
            onClick={handleDetectLocation}
            disabled={detecting}
            className="w-full rounded-2xl border border-[#E3C56A] bg-white text-[#B8860B] py-4 px-6 flex items-center justify-center gap-3 shadow-sm shadow-[#E3C56A]/10 hover:bg-[#FBF3DE]/50 transition-colors"
          >
            <FiNavigation className={detecting ? "animate-pulse" : ""} size={20} />
            <span className="font-semibold text-[15px]">
              {detecting ? "Detecting location..." : "Use Current Location"}
            </span>
          </motion.button>

          {/* Map Preview Area */}
          <motion.div 
            variants={itemVariants}
            className="w-full h-44 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 overflow-hidden relative border border-blue-200"
            style={{
              backgroundImage: 'linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg mb-2 relative">
                <FiMapPin className="text-[#B8860B]" size={24} />
                <div className="absolute -bottom-1 w-2 h-2 bg-[#B8860B] rounded-full shadow" />
              </div>
              <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-medium text-gray-800 shadow-sm border border-gray-100">
                Pune, Maharashtra
              </span>
            </div>
          </motion.div>

          {/* Saved Addresses Section */}
          <motion.section variants={itemVariants} className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-900">Saved Addresses</h3>
              <button 
                onClick={() => alert("Add address coming soon")}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <FiPlus size={16} />
              </button>
            </div>

            <div className="space-y-3">
              {MOCK_ADDRESSES.map((addr) => {
                const isSelected = selectedId === addr.id;
                return (
                  <div 
                    key={addr.id}
                    onClick={() => setSelectedId(addr.id)}
                    className={`relative rounded-xl border p-4 cursor-pointer transition-all duration-200 flex gap-4 ${
                      isSelected 
                        ? "border-[#E3C56A] bg-[#FBF3DE]/30 shadow-sm" 
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-[#E3C56A]/20 text-[#B8860B]" : "bg-gray-100 text-gray-500"
                    }`}>
                      <addr.icon size={20} />
                    </div>
                    <div className="flex-1 pr-6">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900">{addr.label}</h4>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{addr.text}</p>
                    </div>
                    {isSelected && (
                      <div className="absolute top-4 right-4 text-[#B8860B]">
                        <FiCheckCircle size={20} className="fill-current text-white bg-[#B8860B] rounded-full overflow-hidden" />
                      </div>
                    )}
                  </div>
                );
              })}

              <div 
                onClick={() => alert("Add address coming soon")}
                className="rounded-xl border-2 border-dashed border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-gray-500"
              >
                <FiPlus />
                <span className="font-medium text-sm">Add New Address</span>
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
              onClick={handleContinue}
              disabled={!selectedId}
              className={`flex-1 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-opacity ${
                selectedId 
                  ? "bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white shadow-md shadow-[#E3C56A]/20 hover:opacity-90" 
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              Continue to Schedule
              <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SelectAddress() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading address details...</div>}>
      <SelectAddressContent />
    </Suspense>
  );
}
