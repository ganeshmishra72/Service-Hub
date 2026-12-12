'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { FiArrowLeft, FiImage, FiSearch, FiTool, FiZap, FiCheckCircle, FiGrid, FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import { FaSpinner } from 'react-icons/fa';
import { isUuid, readFunnelParams, withFunnelParams } from '@/lib/funnel-params';
import { useAuthStore } from '@/store/AuthStore';
import { useAnalyzeProblemImage, useSaveAIAnalysis } from '@/hooks/AIHooks';
import { restorePendingProblemImage } from '@/lib/problemImageStore';
import { AnalysisResponse } from '@/service/AIService';
import { normalizeAiError } from '@/config/AIConfig';

const PARTICLES = [
  { x: 110, y: 120, d: 14, opacity: 0.35 },
  { x: 320, y: 240, d: 18, opacity: 0.45 },
  { x: 540, y: 90, d: 12, opacity: 0.3 },
  { x: 680, y: 380, d: 16, opacity: 0.5 },
  { x: 210, y: 460, d: 20, opacity: 0.4 },
  { x: 480, y: 310, d: 15, opacity: 0.35 },
];

const analysisSteps = [
  { id: 1, label: 'Analyzing uploaded image with Computer Vision', icon: FiImage },
  { id: 2, label: 'Detecting household issue & severity', icon: FiSearch },
  { id: 3, label: 'Matching Service Catalog & provider skills', icon: FiTool },
  { id: 4, label: 'Synthesizing technical explanation', icon: FiZap },
];

/**
 * Creates a minimal fallback image if user didn't upload a photo
 * so the AI vision pipeline can still execute without failing.
 */
function createFallbackImageBlob(): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 224;
    canvas.height = 224;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(0, 0, 224, 224);
      ctx.fillStyle = '#4a5568';
      ctx.beginPath();
      ctx.arc(112, 112, 60, 0, Math.PI * 2);
      ctx.fill();
    }
    canvas.toBlob((blob) => {
      const file = new File([blob || new Blob()], 'problem_sample.jpg', { type: 'image/jpeg' });
      resolve(file);
    }, 'image/jpeg');
  });
}

function AIAnalysisContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = React.useMemo(() => readFunnelParams(searchParams), [searchParams]);

  const analyzeMutation = useAnalyzeProblemImage();
  const saveAnalysisMutation = useSaveAIAnalysis();

  const [currentStep, setCurrentStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [savedAnalysisId, setSavedAnalysisId] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const analysisStarted = useRef(false);

  // Step progression animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < analysisSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1100);

    return () => clearInterval(interval);
  }, []);

  // Run AI analysis
  const runAnalysis = React.useCallback(async () => {
    setAnalysisError(null);
    setAnalysisResult(null);
    setCurrentStep(0);

    try {
      let imageFile = await restorePendingProblemImage();
      if (!imageFile) {
        imageFile = await createFallbackImageBlob();
      }

      const result = await analyzeMutation.mutateAsync({
        file: imageFile,
        description: funnel.description || 'Household service repair inspection',
        mode: 'hybrid',
      });

      setAnalysisResult(result);

      // Save AI Analysis in booking-service database (backend derives customerId from verified X-User-Id JWT)
      try {
        const pred = result.prediction;
        const rec = result.recommendation;
        const authUserId = useAuthStore.getState().userId;
        const resolvedServiceId =
          isUuid(rec.service_id)
            ? rec.service_id
            : isUuid(funnel.service)
              ? funnel.service
              : undefined;
        const resolvedCategoryId = isUuid(rec.category_id) ? rec.category_id : undefined;

        const saved = await saveAnalysisMutation.mutateAsync({
          ...(isUuid(authUserId) ? { customerId: authUserId } : {}),
          recommendedServiceId: resolvedServiceId,
          recommendedServiceName: rec.service_name,
          recommendedCategoryId: resolvedCategoryId,
          recommendedCategoryName: rec.category_name,
          predictedProblem: pred.problem,
          predictedClass: pred.category,
          confidence: pred.confidence,
          severity: rec.severity || rec.urgency || 'MEDIUM',
          explanation: result.explanation,
          modelVersion: 'v1-mobilenetv2',
          processingStatus: 'COMPLETED',
        });
        if (saved && saved.id) {
          setSavedAnalysisId(saved.id);
        }
      } catch (saveErr) {
        console.warn('Could not persist AI analysis record to booking-service:', saveErr);
      }
    } catch (err: unknown) {
      const normalized = normalizeAiError(err);
      setAnalysisError(normalized.message);
    }
  }, [funnel.description, funnel.service]);

  useEffect(() => {
    if (analysisStarted.current) return;
    analysisStarted.current = true;
    runAnalysis();
  }, [runAnalysis]);

  // Navigate ONLY when a real AI analysis result succeeds
  useEffect(() => {
    if (!analysisResult || analysisError) return;

    const timer = setTimeout(() => {
      setCurrentStep(analysisSteps.length); // mark all done

      const pred = analysisResult.prediction;
      const rec = analysisResult.recommendation;

      const confidenceVal = pred?.confidence
        ? Math.round(pred.confidence * 100).toString()
        : '';

      const resolvedServiceId = rec?.service_id || funnel.service || '';
      const resolvedServiceName = rec?.service_name || rec?.service || funnel.aiServiceName || '';
      const resolvedProblem = pred?.problem || '';
      const resolvedSeverity = rec?.severity || rec?.urgency || 'MEDIUM';
      const resolvedExplanation = analysisResult.explanation || '';
      const resolvedFollowUp = analysisResult.follow_up_question || '';

      const updatedParams = withFunnelParams('/request/ai-result', funnel, {
        service: resolvedServiceId,
        aiServiceName: resolvedServiceName,
        confidence: confidenceVal,
        aiConfidence: confidenceVal,
        aiProblem: resolvedProblem,
        severity: resolvedSeverity,
        explanation: resolvedExplanation,
        followUpQuestion: resolvedFollowUp,
        ...(analysisResult.request_id ? { aiRequestId: analysisResult.request_id } : {}),
        ...(savedAnalysisId ? { aiAnalysisId: savedAnalysisId } : {}),
      });

      router.push(updatedParams);
    }, 1800);

    return () => clearTimeout(timer);
  }, [analysisResult, analysisError, funnel, router, savedAnalysisId]);

  return (
    <div className="min-h-screen bg-[#0C0C0F] text-white flex flex-col relative overflow-hidden">
      {/* Background Particles */}
      {PARTICLES.map((p, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-[#E3C56A]/20"
          initial={{
            x: p.x,
            y: p.y,
            opacity: p.opacity,
          }}
          animate={{
            y: [null, 540],
            x: [null, 760],
            opacity: [null, p.opacity],
          }}
          transition={{
            duration: p.d,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}

      {/* Header */}
      <div className="absolute top-0 left-0 p-4 z-10">
        <button
          onClick={() => router.back()}
          className="p-2 text-white/80 hover:text-white transition-colors"
          aria-label="Go back"
        >
          <FiArrowLeft size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 w-full max-w-md mx-auto">
        {/* Animated AI Scanner Element */}
        <div className="relative w-48 h-48 mb-10 flex items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full border border-[#E3C56A]/20"
            animate={{ scale: [1, 1.5], opacity: [1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.div
            className="absolute inset-4 rounded-full border border-[#E3C56A]/40"
            animate={{ scale: [1, 1.4], opacity: [1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
          />
          <motion.div
            className="absolute inset-8 rounded-full border border-[#E3C56A]/60"
            animate={{ scale: [1, 1.3], opacity: [1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 1 }}
          />

          <div className="relative z-10 text-[#E3C56A]">
            <FiGrid size={48} />
          </div>

          {/* Scanning line */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1 bg-[#E3C56A] shadow-[0_0_15px_#E3C56A]"
            animate={{ y: [0, 192, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* Error state when AI Service is unavailable / timed out */}
        {analysisError ? (
          <div className="w-full rounded-2xl border border-rose-500/40 bg-rose-950/40 p-5 text-center space-y-4">
            <FiAlertTriangle className="mx-auto text-rose-400" size={32} />
            <div>
              <h2 className="text-base font-bold text-white">AI Diagnostic Unavailable</h2>
              <p className="mt-1 text-xs text-rose-200 leading-relaxed">{analysisError}</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={runAnalysis}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E3C56A] px-4 py-2.5 text-xs font-bold text-neutral-950 hover:brightness-105"
              >
                <FiRefreshCw size={14} />
                Retry AI Analysis
              </button>
              <button
                type="button"
                onClick={() => router.push(withFunnelParams('/request/confirm-problem', funnel))}
                className="flex-1 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                Continue Without AI
              </button>
            </div>
          </div>
        ) : (
          /* Steps */
          <div className="w-full space-y-3 mb-6">
            <AnimatePresence>
              {analysisSteps.map((step, index) => {
                if (index > currentStep) return null;

                const isComplete = index < currentStep;
                const isActive = index === currentStep;

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center p-3.5 rounded-xl bg-white/5 border transition-colors ${
                      isActive ? 'border-[#E3C56A]/60 shadow-[0_0_10px_rgba(227,197,106,0.15)]' : 'border-white/10'
                    }`}
                  >
                    <div className="mr-3.5 flex-shrink-0">
                      {isComplete ? (
                        <FiCheckCircle className="text-emerald-400" size={22} />
                      ) : isActive ? (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                          <FaSpinner className="text-[#E3C56A]" size={20} />
                        </motion.div>
                      ) : (
                        <step.icon className="text-white/40" size={20} />
                      )}
                    </div>
                    <span className={`text-sm font-medium ${isActive || isComplete ? 'text-white' : 'text-neutral-400'}`}>
                      {step.label}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Powered by AI Badge */}
        <div className="mt-auto pt-6 pb-2 text-xs font-semibold text-neutral-400 tracking-widest uppercase flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Service HUB PyTorch Vision &middot; MobileNetV2
        </div>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
        <motion.div
          className="h-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B]"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 4, ease: 'linear' }}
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
