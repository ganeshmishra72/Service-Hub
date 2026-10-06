'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { FiCpu, FiAlertCircle, FiStar, FiArrowRight, FiInfo } from 'react-icons/fi';
import { FlowHeader } from './FlowHeader';
import { SERVICES } from '@/lib/services-data';

function AIResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get('service') || '';
  const service = SERVICES.find((s) => s.id === serviceId);

  const [confidence, setConfidence] = useState(0);
  const targetConfidence = 87;

  useEffect(() => {
    const controls = setInterval(() => {
      setConfidence((prev) => {
        if (prev >= targetConfidence) {
          clearInterval(controls);
          return targetConfidence;
        }
        return prev + 1;
      });
    }, 20); // Quick animation

    return () => clearInterval(controls);
  }, []);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidence / 100) * circumference;

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col bg-white shadow-sm relative">
        <FlowHeader title="AI Result" step={3} totalSteps={7} onBack={() => router.back()} />

        <div className="flex-1 overflow-y-auto pb-40">
          {/* Top Hero Card */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white m-4 rounded-2xl shadow-md flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-full">
              <FiCpu size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Analysis Complete</h2>
              <p className="text-emerald-100 text-sm mt-1">Problem detected with high confidence</p>
            </div>
          </div>

          <div className="px-4 space-y-6">
            {/* Confidence Section */}
            <div className="flex flex-col items-center justify-center p-6 bg-neutral-50 rounded-2xl border border-neutral-100">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-neutral-200"
                  />
                  <motion.circle
                    cx="64"
                    cy="64"
                    r={radius}
                    stroke="#E3C56A"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-[#B8860B]">{confidence}%</span>
                </div>
              </div>
              <p className="mt-4 font-medium text-neutral-600">AI Confidence Score</p>
            </div>

            {/* Detected Problem Card */}
            <div className="border border-orange-100 bg-orange-50/50 rounded-2xl p-5">
              <div className="flex items-center space-x-3 mb-3">
                <FiAlertCircle className="text-orange-500" size={24} />
                <h3 className="font-semibold text-neutral-900">Detected Problem</h3>
              </div>
              <p className="text-neutral-700 font-medium leading-relaxed">
                {service ? `${service.name} issue — Problem detected likely requires professional inspection and repair.` : 'AC compressor failure — Unit not cooling due to refrigerant leak and compressor wear'}
              </p>
              
              <div className="mt-4 p-4 bg-white rounded-xl border border-orange-100 text-sm text-neutral-600">
                <div className="flex space-x-2 mb-2 text-neutral-800 font-medium">
                  <FiInfo className="mt-0.5 text-orange-500" size={16} />
                  <span>Technical Explanation</span>
                </div>
                Our visual and acoustic analysis indicates a high likelihood of mechanical failure. The system patterns match known instances of refrigerant leakage leading to compressor stress.
              </div>
            </div>

            {/* Priority Badges */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-center">
                <p className="text-xs text-red-600 font-medium mb-1 uppercase tracking-wide">Priority</p>
                <p className="font-bold text-red-700 text-sm">High</p>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-center">
                <p className="text-xs text-amber-600 font-medium mb-1 uppercase tracking-wide">Response</p>
                <p className="font-bold text-amber-700 text-sm">2-4 hrs</p>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-center">
                <p className="text-xs text-blue-600 font-medium mb-1 uppercase tracking-wide">Complexity</p>
                <p className="font-bold text-blue-700 text-sm">Moderate</p>
              </div>
            </div>

            {/* Recommended Service */}
            <div className="border-2 border-[#E3C56A] bg-[#FBF3DE] rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#E3C56A] text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                RECOMMENDED
              </div>
              <div className="flex items-start space-x-4 mt-2">
                <div className="bg-white p-3 rounded-full text-[#B8860B] shadow-sm">
                  <FiStar size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900">{service?.name || 'AC Repair & Service'}</h3>
                  <p className="text-sm text-neutral-600 mt-1">Specialized technician required</p>
                  <p className="mt-2 font-semibold text-[#96730B]">Est. ₹399 – ₹799</p>
                </div>
              </div>
            </div>

            {/* Suggested Next Action */}
            <div className="bg-neutral-900 text-white rounded-2xl p-5 flex items-center justify-between shadow-md">
              <span className="font-medium">Book a certified technician for on-site inspection</span>
              <FiArrowRight size={24} className="text-[#E3C56A] flex-shrink-0 ml-4" />
            </div>
          </div>
        </div>

        {/* Bottom Sticky CTA */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-neutral-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button
            onClick={() => router.push(`/request/confirm-problem?service=${serviceId}`)}
            className="w-full bg-[#E3C56A] hover:bg-[#B8860B] text-neutral-900 font-bold py-4 rounded-xl transition-colors shadow-sm"
          >
            Confirm Problem & Continue
          </button>
          <button 
            onClick={() => router.back()}
            className="w-full text-center mt-3 text-sm font-medium text-neutral-500 hover:text-neutral-700 pb-2"
          >
            Re-analyse
          </button>
        </div>
      </div>
    </div>
  );
}

export function AIResult() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E3C56A]" /></div>}>
      <AIResultContent />
    </Suspense>
  );
}
