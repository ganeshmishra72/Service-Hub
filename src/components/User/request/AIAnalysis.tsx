'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { FiArrowLeft, FiImage, FiSearch, FiTool, FiZap, FiCheckCircle, FiGrid } from 'react-icons/fi';
import { FaSpinner } from 'react-icons/fa';

const analysisSteps = [
  { id: 1, label: 'Analyzing uploaded media', icon: FiImage },
  { id: 2, label: 'Detecting problem type', icon: FiSearch },
  { id: 3, label: 'Identifying best service', icon: FiTool },
  { id: 4, label: 'Generating recommendation', icon: FiZap },
];

function AIAnalysisContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get('service') || '';
  
  const [currentStep, setCurrentStep] = useState(0);
  const [particles, setParticles] = useState<{x: number, y: number, d: number}[]>([]);

  useEffect(() => {
    setParticles([...Array(6)].map(() => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      d: Math.random() * 10 + 10
    })));
  }, []);

  useEffect(() => {
    // 6 seconds total, 4 steps -> 1.5s per step
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= analysisSteps.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    const navTimeout = setTimeout(() => {
      router.push(`/request/ai-result?service=${serviceId}`);
    }, 6000);

    return () => {
      clearInterval(interval);
      clearTimeout(navTimeout);
    };
  }, [router, serviceId]);

  return (
    <div className="min-h-screen bg-[#0C0C0F] text-white flex flex-col relative overflow-hidden">
      {/* Background Particles */}
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-[#E3C56A]/20"
          initial={{
            x: p.x,
            y: p.y,
            opacity: Math.random() * 0.5 + 0.2
          }}
          animate={{
            y: [null, Math.random() * window.innerHeight],
            x: [null, Math.random() * window.innerWidth],
            opacity: [null, Math.random() * 0.5 + 0.2]
          }}
          transition={{
            duration: p.d,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ))}

      {/* Header (Minimal) */}
      <div className="absolute top-0 left-0 p-4 z-10">
        <button onClick={() => router.back()} className="p-2 text-white/80 hover:text-white transition-colors">
          <FiArrowLeft size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 w-full max-w-md mx-auto">
        
        {/* Animated Brain/Scan Element */}
        <div className="relative w-48 h-48 mb-12 flex items-center justify-center">
          {/* Concentric rings */}
          <motion.div
            className="absolute inset-0 rounded-full border border-[#E3C56A]/20"
            animate={{ scale: [1, 1.5], opacity: [1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.div
            className="absolute inset-4 rounded-full border border-[#E3C56A]/40"
            animate={{ scale: [1, 1.4], opacity: [1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
          />
          <motion.div
            className="absolute inset-8 rounded-full border border-[#E3C56A]/60"
            animate={{ scale: [1, 1.3], opacity: [1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 1 }}
          />
          
          <div className="relative z-10 text-[#E3C56A]">
            <FiGrid size={48} />
          </div>

          {/* Scanning line */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1 bg-[#E3C56A] shadow-[0_0_15px_#E3C56A]"
            animate={{ y: [0, 192, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* Steps */}
        <div className="w-full space-y-3 mb-8">
          <AnimatePresence>
            {analysisSteps.map((step, index) => {
              if (index > currentStep) return null;
              
              const isComplete = index < currentStep;
              const isActive = index === currentStep;

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-center p-4 rounded-xl bg-white/5 border ${
                    isActive ? 'border-[#E3C56A]/50' : 'border-white/10'
                  }`}
                >
                  <div className="mr-4">
                    {isComplete ? (
                      <FiCheckCircle className="text-emerald-400" size={24} />
                    ) : isActive ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                        <FaSpinner className="text-[#E3C56A]" size={24} />
                      </motion.div>
                    ) : (
                      <step.icon className="text-white/40" size={24} />
                    )}
                  </div>
                  <span className={`font-medium ${isActive || isComplete ? 'text-white' : 'text-neutral-400'}`}>
                    {step.label}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Powered by AI Badge */}
        <div className="mt-auto pt-8 pb-4 text-sm font-medium text-white/50 tracking-widest uppercase">
          Powered by AI
        </div>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
        <motion.div
          className="h-full bg-[#E3C56A]"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 6, ease: "linear" }}
        />
      </div>
    </div>
  );
}

export function AIAnalysis() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0C0C0F]" />}>
      <AIAnalysisContent />
    </Suspense>
  );
}
