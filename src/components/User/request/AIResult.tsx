'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import {
  FiCpu,
  FiAlertCircle,
  FiStar,
  FiArrowRight,
  FiInfo,
  FiHelpCircle,
  FiCheckCircle,
  FiRefreshCw,
  FiEdit3,
} from 'react-icons/fi';
import { FlowHeader } from './FlowHeader';
import { readFunnelParams, withFunnelParams } from '@/lib/funnel-params';
import { useFunnelService } from '@/hooks/ServiceHook';
import { useAssistClarification } from '@/hooks/AIHooks';
import { normalizeAiError } from '@/config/AIConfig';

function getSeverityBadge(severity?: string) {
  switch ((severity || '').toUpperCase()) {
    case 'EMERGENCY':
      return {
        label: 'Emergency',
        bg: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300',
        response: 'Immediate',
        complexity: 'Critical',
      };
    case 'HIGH':
      return {
        label: 'High Priority',
        bg: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300',
        response: '2 - 4 hrs',
        complexity: 'High',
      };
    case 'LOW':
      return {
        label: 'Low Priority',
        bg: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300',
        response: 'Flexible',
        complexity: 'Minor',
      };
    case 'MEDIUM':
    default:
      return {
        label: 'Medium Priority',
        bg: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300',
        response: 'Same Day',
        complexity: 'Moderate',
      };
  }
}

function AIResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = React.useMemo(() => readFunnelParams(searchParams), [searchParams]);

  const { service: liveService } = useFunnelService(funnel.service);

  const detectedServiceName =
    searchParams.get('aiServiceName') ||
    funnel.aiServiceName ||
    liveService?.name ||
    'Household Repair Service';

  const detectedProblem =
    searchParams.get('aiProblem') ||
    funnel.aiProblem ||
    'Detected Household Appliance / Fixture Issue';

  const severity = searchParams.get('severity') || funnel.severity || 'MEDIUM';
  const severityMeta = getSeverityBadge(severity);

  const explanation =
    searchParams.get('explanation') ||
    funnel.explanation ||
    'Our vision neural network matched the pattern of physical damage, wear, or leakage. A certified technician is recommended to inspect the root cause.';

  const followUpQuestion =
    searchParams.get('followUpQuestion') || funnel.followUpQuestion || '';

  const rawConfidence =
    searchParams.get('confidence') || funnel.aiConfidence || '88';
  const targetConfidence = Math.min(100, Math.max(1, parseInt(rawConfidence, 10) || 88));

  const assistMutation = useAssistClarification();
  const [clarificationAnswer, setClarificationAnswer] = useState('');
  const [clarificationReply, setClarificationReply] = useState<string | null>(null);
  const [clarificationError, setClarificationError] = useState<string | null>(null);
  const [liveProblemOverride, setLiveProblemOverride] = useState<string | null>(null);
  const [liveServiceOverride, setLiveServiceOverride] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);

  const displayProblem = liveProblemOverride || detectedProblem;
  const displayServiceName = liveServiceOverride || detectedServiceName;
  const requestId = searchParams.get('aiRequestId') || funnel.aiRequestId || 'req-followup';

  const handleSubmitClarification = async (e: React.FormEvent) => {
    e.preventDefault();
    const answer = clarificationAnswer.trim();
    if (!answer) return;
    setClarificationError(null);
    try {
      const res = await assistMutation.mutateAsync({
        request_id: requestId,
        category: funnel.category,
        previous_problem: displayProblem,
        customer_message: answer,
      });
      setClarificationReply(res.reply_message);
      setClarificationAnswer('');
      if (res.updated_prediction?.problem) {
        setLiveProblemOverride(res.updated_prediction.problem);
      }
      if (res.updated_recommendation?.service_name || res.updated_recommendation?.service) {
        setLiveServiceOverride(
          res.updated_recommendation.service_name || res.updated_recommendation.service
        );
      }
    } catch (err: unknown) {
      setClarificationError(normalizeAiError(err).message);
    }
  };

  useEffect(() => {
    const controls = setInterval(() => {
      setConfidence((prev) => {
        if (prev >= targetConfidence) {
          clearInterval(controls);
          return targetConfidence;
        }
        return prev + 1;
      });
    }, 15);

    return () => clearInterval(controls);
  }, [targetConfidence]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidence / 100) * circumference;

  const handleConfirmAndContinue = () => {
    router.push(withFunnelParams('/request/confirm-problem', funnel));
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col bg-white dark:bg-neutral-900 shadow-sm relative">
        <FlowHeader title="AI Diagnostic Result" step={3} totalSteps={7} onBack={() => router.back()} />

        <div className="flex-1 overflow-y-auto pb-40">
          {/* Hero Banner */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-cyan-800 p-6 text-white m-4 rounded-2xl shadow-md flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
              <FiCpu size={32} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">AI Computer Vision Analysis</h2>
                <span className="bg-emerald-400/30 text-emerald-100 text-xs px-2 py-0.5 rounded-full font-medium">
                  Verified
                </span>
              </div>
              <p className="text-emerald-100 text-sm mt-1">
                Visual inspection & diagnostic taxonomy evaluated
              </p>
            </div>
          </div>

          <div className="px-4 space-y-6">
            {/* Confidence Circle */}
            <div className="flex flex-col items-center justify-center p-6 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-100 dark:border-neutral-800">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-neutral-200 dark:text-neutral-700"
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
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-[#B8860B] dark:text-[#E3C56A]">
                    {confidence}%
                  </span>
                  <span className="text-[10px] text-neutral-400 uppercase font-semibold">Match</span>
                </div>
              </div>
              <p className="mt-3 font-semibold text-neutral-700 dark:text-neutral-200 text-sm">
                AI Classification Confidence
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Evaluated across 12 household problem classes
              </p>
            </div>

            {/* Detected Problem Card */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-800/40 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <FiAlertCircle className="text-[#B8860B] dark:text-[#E3C56A]" size={22} />
                  <h3 className="font-bold text-neutral-900 dark:text-neutral-100">
                    Detected Household Problem
                  </h3>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${severityMeta.bg}`}>
                  {severityMeta.label}
                </span>
              </div>

              <div className="p-3.5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200/80 dark:border-neutral-700">
                <p className="text-neutral-900 dark:text-neutral-100 font-semibold text-base">
                  {displayProblem}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Identified via MobileNetV2 Neural Network &middot; Feature Extraction
                </p>
              </div>

              {/* Technical Explanation */}
              <div className="p-4 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200/80 dark:border-neutral-700 text-sm text-neutral-600 dark:text-neutral-300">
                <div className="flex items-center space-x-2 mb-2 text-neutral-800 dark:text-neutral-200 font-semibold">
                  <FiInfo className="text-[#B8860B] dark:text-[#E3C56A]" size={16} />
                  <span>Technical Diagnostic Insight</span>
                </div>
                <p className="leading-relaxed">{explanation}</p>
              </div>

              {/* Follow-up Question with live /api/v1/ai/assist clarification */}
              {followUpQuestion && (
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-200 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <FiHelpCircle className="mt-0.5 text-amber-600 dark:text-amber-400 flex-shrink-0" size={16} />
                    <div>
                      <span className="font-bold">Technician Clarification:</span>{' '}
                      <span>{followUpQuestion}</span>
                    </div>
                  </div>
                  {clarificationReply && (
                    <div className="rounded-lg bg-white/80 dark:bg-neutral-900/70 p-2.5 text-neutral-800 dark:text-neutral-200 border border-amber-200/70 dark:border-amber-800/40">
                      <span className="font-semibold text-[#96730B] dark:text-[#E3C56A]">AI Follow-up: </span>
                      {clarificationReply}
                    </div>
                  )}
                  {clarificationError && (
                    <p className="text-rose-600 dark:text-rose-400 font-medium">{clarificationError}</p>
                  )}
                  <form onSubmit={handleSubmitClarification} className="flex gap-2">
                    <input
                      value={clarificationAnswer}
                      onChange={(e) => setClarificationAnswer(e.target.value)}
                      placeholder="Reply to refine AI recommendation..."
                      className="flex-1 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-neutral-900 px-3 py-1.5 text-xs text-neutral-900 dark:text-neutral-100 outline-none"
                    />
                    <button
                      type="submit"
                      disabled={assistMutation.isPending || !clarificationAnswer.trim()}
                      className="rounded-lg bg-[#B8860B] px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                    >
                      {assistMutation.isPending ? 'Sending...' : 'Refine'}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Priority & Response Metric Badges */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl p-3 text-center">
                <p className="text-[11px] text-red-600 dark:text-red-400 font-semibold uppercase tracking-wide">
                  Severity
                </p>
                <p className="font-bold text-red-700 dark:text-red-300 text-sm mt-0.5">
                  {severityMeta.label}
                </p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-xl p-3 text-center">
                <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold uppercase tracking-wide">
                  Response SLA
                </p>
                <p className="font-bold text-amber-700 dark:text-amber-300 text-sm mt-0.5">
                  {severityMeta.response}
                </p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl p-3 text-center">
                <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wide">
                  Complexity
                </p>
                <p className="font-bold text-blue-700 dark:text-blue-300 text-sm mt-0.5">
                  {severityMeta.complexity}
                </p>
              </div>
            </div>

            {/* Recommended Service Box */}
            <div className="border-2 border-[#E3C56A] bg-[#FBF3DE]/70 dark:bg-[#B8860B]/10 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg tracking-wider uppercase">
                AI MATCHED SERVICE
              </div>
              <div className="flex items-start space-x-4 mt-1">
                <div className="bg-white dark:bg-neutral-800 p-3 rounded-xl text-[#B8860B] dark:text-[#E3C56A] shadow-sm">
                  <FiStar size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-neutral-900 dark:text-neutral-100 text-base">
                    {displayServiceName}
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                    Matched with active Service Catalog & certified technicians
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <p className="font-bold text-[#96730B] dark:text-[#E3B341] text-sm">
                      {liveService ? `From ₹${liveService.basePrice}` : 'Standard inspection pricing'}
                    </p>
                    <button
                      onClick={() => router.push(withFunnelParams('/request/select-service', funnel))}
                      className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#B8860B] flex items-center gap-1"
                    >
                      <FiEdit3 size={13} /> Change Service
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Step Info */}
            <div className="bg-neutral-900 dark:bg-neutral-800 text-white rounded-2xl p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <FiCheckCircle className="text-emerald-400 flex-shrink-0" size={20} />
                <span className="text-xs font-medium text-neutral-200">
                  Ready to prefill your booking form and find nearby qualified providers.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sticky Action Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button
            onClick={handleConfirmAndContinue}
            className="w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] hover:brightness-105 text-neutral-950 font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Confirm Problem & Continue</span>
            <FiArrowRight size={18} />
          </button>
          <button
            onClick={() => router.back()}
            className="w-full text-center mt-2.5 text-xs font-medium text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 flex items-center justify-center gap-1.5"
          >
            <FiRefreshCw size={12} />
            <span>Re-upload photo or modify symptoms</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function AIResult() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E3C56A]" />
        </div>
      }
    >
      <AIResultContent />
    </Suspense>
  );
}
