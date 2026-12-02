// app/provider/status-flow/ProviderStatusFlowPageClient.tsx
"use client";

import React, { useState } from "react";
import ProviderLayout from "@/components/Provider/Layout";
import ProviderJobStatusFlow from "@/components/Provider/Status/ProviderJobStatusFlow";
import {
  StateDemoSwitcher,
  type DemoStateMode,
  LoadingState,
  SkeletonList,
  SkeletonStats,
  SkeletonCard,
  EmptyNoRequestsState,
  EmptyNoJobsTodayState,
  EmptyNoEarningsState,
  EmptyNoReviewsState,
  StateKycPending,
  StateKycRejected,
  StatePaymentPending,
  EmptyNoNotificationsState,
  ErrorState,
  SuccessState,
} from "@/components/Provider/Common/StateViews";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProviderJobStatusKey } from "@/types/providerStatus";

export default function ProviderStatusFlowPageClient() {
  const [demoMode, setDemoMode] = useState<DemoStateMode>("content");
  const [currentStatus, setCurrentStatus] = useState<ProviderJobStatusKey>("SERVICE_STARTED");

  const sampleJob = {
    id: "JOB-2026-8942",
    customerName: "Vikram Malhotra",
    customerPhone: "+91 98230 19482",
    customerAddress: "Flat 402, Marvel Orchid, Hinjewadi Phase 1, Pune",
    serviceName: "AC Deep Clean & Jet Pump Service",
    price: "₹1,850",
  };

  return (
    <ProviderLayout>
      <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />

      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            Lifecycle System
          </Badge>
          <span className="text-xs text-slate-500 dark:text-neutral-400">
            Standard 9-Step Provider Workflow
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-3xl">
          Job Status System & Visual States
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-neutral-400">
          Maintain visual consistency across New Request, Accepted, En Route, Arrived, Started, In Progress, Completed, Invoiced, and Paid.
        </p>
      </div>

      {/* Main Status Flow Component */}
      {demoMode === "content" && (
        <div className="space-y-8">
          <ProviderJobStatusFlow
            currentStatus={currentStatus}
            onStatusChange={setCurrentStatus}
            jobData={sampleJob}
            interactive={true}
          />

          {/* Quick States Showcase Grid */}
          <div className="border-t border-slate-200/80 pt-8 dark:border-white/10">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-neutral-100">
              Visual State Components Preview
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  State: KYC Pending
                </p>
                <StateKycPending onCheckStatus={() => alert("Verification in progress")} />
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  State: KYC Rejected
                </p>
                <StateKycRejected onReupload={() => alert("Open upload modal")} />
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  State: Payment Pending
                </p>
                <StatePaymentPending onTrackPayout={() => alert("Tracking IMPS ref")} />
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  State: No New Requests
                </p>
                <EmptyNoRequestsState onRefresh={() => alert("Radar refreshed")} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Specific Demo State Views */}
      {demoMode === "loading" && (
        <LoadingState
          title="Synchronizing Job Telemetry..."
          description="Fetching live technician GPS, stage timestamps, and customer payment gateway confirmation."
        />
      )}

      {demoMode === "skeleton" && (
        <div className="space-y-6">
          <SkeletonStats />
          <SkeletonList count={3} />
        </div>
      )}

      {demoMode === "empty_requests" && (
        <EmptyNoRequestsState onRefresh={() => setDemoMode("content")} />
      )}

      {demoMode === "empty_jobs" && (
        <EmptyNoJobsTodayState onGoOnline={() => setDemoMode("content")} />
      )}

      {demoMode === "empty_earnings" && (
        <EmptyNoEarningsState onViewPricing={() => setDemoMode("content")} />
      )}

      {demoMode === "empty_reviews" && (
        <EmptyNoReviewsState onShareProfile={() => setDemoMode("content")} />
      )}

      {demoMode === "kyc_pending" && (
        <StateKycPending onCheckStatus={() => setDemoMode("content")} />
      )}

      {demoMode === "kyc_rejected" && (
        <StateKycRejected onReupload={() => setDemoMode("content")} />
      )}

      {demoMode === "payment_pending" && (
        <StatePaymentPending onTrackPayout={() => setDemoMode("content")} />
      )}

      {demoMode === "empty_notifications" && <EmptyNoNotificationsState />}

      {demoMode === "error" && (
        <ErrorState
          title="Failed to update Job Status"
          description="The server timed out while updating status to 'IN_PROGRESS'. Please check your network and retry."
          errorCode="ERR_STATUS_DISPATCH_FAIL"
          onRetry={() => setDemoMode("content")}
        />
      )}

      {demoMode === "success" && (
        <SuccessState
          title="Job Marked as Completed"
          description="Job completion recorded. Customer invoice and net provider earnings (85% after 15% platform commission) update once payment is verified."
          actionLabel="Back to Active Job Flow"
          onAction={() => setDemoMode("content")}
        />
      )}
    </ProviderLayout>
  );
}
