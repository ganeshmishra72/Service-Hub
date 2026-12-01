// components/Provider/JobExecution/ProviderJobExecution.tsx
"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiNavigation,
  FiMapPin,
  FiPlay,
  FiTool,
  FiCheckCircle,
  FiClock,
  FiPhone,
  FiMessageSquare,
  FiArrowLeft,
  FiChevronRight,
  FiDollarSign,
  FiPackage,
  FiCamera,
  FiRotateCcw,
  FiCheck,
  FiShare2,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "../Layout";
import NavigationSection from "./NavigationSection";
import ArrivedSection from "./ArrivedSection";
import StartServiceSection from "./StartServiceSection";
import ImageUploadManager from "./ImageUploadManager";
import MaterialsManager from "./MaterialsManager";
import { CallCustomerModal, ChatCustomerModal } from "./ContactModals";
import JobCompletionModal from "./JobCompletionModal";
import { useExecutionMaterials, useAddExecutionMaterial, useRemoveExecutionMaterial, useExecutionImages, useAddExecutionImage } from "@/hooks/ExecutionHooks";
import { useProviderBookings, useStartBooking, useCompleteBooking, useMarkBookingArrived } from "@/hooks/BookingHooks";
import { useUpdateProviderLocation } from "@/hooks/MatchingHooks";
import { useAllCustomerProfiles } from "@/hooks/customerHooks";
import { useServices } from "@/hooks/ServiceHook";
import { SAMPLE_EXECUTION_JOBS } from "./jobExecutionData";
import type {
  ExecutionJob,
  ExecutionStage,
  JobImageItem,
  MaterialItem,
} from "@/types/jobExecution";
import toast from "react-hot-toast";

const STAGES: { id: ExecutionStage; label: string; icon: typeof FiNavigation }[] = [
  { id: "navigation", label: "Navigation", icon: FiNavigation },
  { id: "arrived", label: "Arrived", icon: FiMapPin },
  { id: "start_service", label: "Start Service", icon: FiPlay },
  { id: "in_progress", label: "Execution & Spares", icon: FiTool },
  { id: "completed", label: "Completed", icon: FiCheckCircle },
];

export default function ProviderJobExecution() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryJobId = searchParams.get("jobId") || searchParams.get("id");
  const urlStage = searchParams.get("stage") as ExecutionStage | null;

  const bookingsQuery = useProviderBookings();
  const customersQuery = useAllCustomerProfiles();
  const servicesQuery = useServices();

  const activeBooking = bookingsQuery.data?.find(b =>
    ["ON_THE_WAY", "ARRIVED", "IN_PROGRESS", "ACCEPTED"].includes(b.status)
  ) || bookingsQuery.data?.[0];

  const effectiveJobId = queryJobId || activeBooking?.id || "job-4";

  const arrivedMutation = useMarkBookingArrived();
  const startMutation = useStartBooking();
  const completeMutation = useCompleteBooking();
  const updateLocationMutation = useUpdateProviderLocation();
  
  const materialsQuery = useExecutionMaterials(effectiveJobId);
  const imagesQuery = useExecutionImages(effectiveJobId);
  const addMaterialMutation = useAddExecutionMaterial(effectiveJobId);
  const removeMaterialMutation = useRemoveExecutionMaterial(effectiveJobId);
  const addImageMutation = useAddExecutionImage(effectiveJobId);

  const rawBooking = bookingsQuery.data?.find(b => b.id === effectiveJobId);
  const customer = customersQuery.data?.find(c => c.id === rawBooking?.customerId);
  const service = (Array.isArray(servicesQuery.data) ? servicesQuery.data : []).find(s => s.id === rawBooking?.serviceId);

  const initialJob: ExecutionJob = rawBooking ? {
    id: rawBooking.id,
    serviceTitle: service?.name || "Service",
    category: "Repairs",
    basePrice: rawBooking.estimatedPrice || 0,
    customer: {
      id: rawBooking.customerId,
      name: customer ? customer.firstName + " " + customer.lastName : "Customer",
      phone: customer?.phone || "+91 0000000000",
      rating: 4.8,
      totalBookings: 3,
      memberSince: "2024",
    },
    customerLocation: { address: "Address from backend", coordinates: { lat: 18.5, lng: 73.8 } },
    providerLocation: { address: "Current", coordinates: { lat: 18.5, lng: 73.8 }, gpsStatus: "active", accuracy: "5m", lastUpdated: "Just now" },
    navigation: { distance: "5 km", eta: "15 min", trafficCondition: "moderate", nextTurnInstruction: "Continue straight" },
    customerProblem: { title: "Issue reported", description: rawBooking.problemDescription || "No description", urgency: "normal" },
    schedule: { date: new Date(rawBooking.scheduledAt).toLocaleDateString(), scheduledTime: new Date(rawBooking.scheduledAt).toLocaleTimeString() },
    providerNotes: "",
    images: (imagesQuery.data || []).map(img => ({ id: img.id, phase: img.phase as any, name: img.name, url: img.url, timestamp: new Date().toISOString() })),
    materials: (materialsQuery.data || []).map(m => ({ id: m.id, name: m.name, quantity: m.quantity, unitPrice: m.unitPrice, total: m.total, addedAt: new Date().toISOString() })),
    stage: rawBooking.status === "COMPLETED" ? "completed" : rawBooking.status === "IN_PROGRESS" ? "in_progress" : rawBooking.status === "ARRIVED" ? "start_service" : rawBooking.status === "ON_THE_WAY" ? "arrived" : "navigation"
  } : SAMPLE_EXECUTION_JOBS["job-4"];

  const [job, setJob] = useState<ExecutionJob>(initialJob);

  useEffect(() => {
    if (rawBooking) {
      setJob(initialJob);
      if (urlStage) {
        setJob(prev => ({ ...prev, stage: urlStage }));
      }
    }
  }, [rawBooking?.status, effectiveJobId, urlStage, materialsQuery.data, imagesQuery.data]);

  // Real-time GPS Location Tracking to Location Service
  useEffect(() => {
    if (job.stage === "navigation" && typeof window !== "undefined" && navigator.geolocation) {
      const updateLocation = (pos: GeolocationPosition) => {
        const { latitude, longitude, accuracy } = pos.coords;
        updateLocationMutation.mutate({ latitude, longitude });
        setJob((prev) => ({
          ...prev,
          providerLocation: {
            ...prev.providerLocation,
            coordinates: { lat: latitude, lng: longitude },
            accuracy: `${Math.round(accuracy)}m`,
            lastUpdated: "Just now",
          },
        }));
      };

      navigator.geolocation.getCurrentPosition(updateLocation, (err) => {
        console.warn("Initial GPS position error:", err.message);
      }, { enableHighAccuracy: true });

      const watchId = navigator.geolocation.watchPosition(
        updateLocation,
        (err) => console.warn("GPS watch position error:", err.message),
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }
  }, [job.stage]);


  // Modals state
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [completionModalOpen, setCompletionModalOpen] = useState(false);

  // Active Service Timer State (Stopwatch)
  const [timerSeconds, setTimerSeconds] = useState(140); // default 2m 20s
  const [timerRunning, setTimerRunning] = useState(job.stage === "in_progress");

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Stage Transitions
  const handleStageSelect = (stageId: ExecutionStage) => {
    setJob((prev) => ({ ...prev, stage: stageId }));
    if (stageId === "in_progress") {
      setTimerRunning(true);
    }
  };

  const handleMarkArrived = () => {
    arrivedMutation.mutate(job.id, {
      onSuccess: () => {
        setJob((prev) => ({ ...prev, stage: "arrived" }));
      }
    });
  };

  const handleStartService = (notesFromSection?: string) => {
    startMutation.mutate(job.id, {
      onSuccess: () => {
        setJob((prev) => ({ ...prev, stage: "in_progress", providerNotes: notesFromSection || prev.providerNotes }));
      }
    });
  };

  // Image Management Handlers
  const handleAddImage = (newImage: JobImageItem) => {
    addImageMutation.mutate({ phase: newImage.phase, name: newImage.name, url: newImage.url });
  };

  const handleDeleteImage = (imageId: string) => {
    setJob((prev) => ({
      ...prev,
      images: prev.images.filter((img) => img.id !== imageId),
    }));
  };

  const handleReplaceImage = (imageId: string, updated: Partial<JobImageItem>) => {
    setJob((prev) => ({
      ...prev,
      images: prev.images.map((img) =>
        img.id === imageId ? { ...img, ...updated } : img
      ),
    }));
  };

  // Material Management Handlers
  const handleAddMaterial = (material: MaterialItem) => {
    addMaterialMutation.mutate({ name: material.name, quantity: material.quantity, unitPrice: material.unitPrice, total: material.total });
  };

  const handleEditMaterial = (id: string, updated: Partial<MaterialItem>) => {
    setJob((prev) => ({
      ...prev,
      materials: prev.materials.map((m) => (m.id === id ? { ...m, ...updated } : m)),
    }));
  };

  const handleRemoveMaterial = (id: string) => {
    removeMaterialMutation.mutate(id);
  };
const handleFinishJob = () => {
  completeMutation.mutate(
    { id: job.id }, // Pass as an object matching { id: string; finalPrice?: number }
    {
      onSuccess: () => {
        setTimerRunning(false);
        setCompletionModalOpen(false);
        setJob((prev) => ({ ...prev, stage: "completed" }));
      },
    }
  );
};

  // Switch Job Handler
  const handleSwitchJob = (jobId: string) => {
    const foundBooking = bookingsQuery.data?.find((b) => b.id === jobId);
    if (foundBooking) {
      router.push(`/provider/jobs/execution?jobId=${jobId}`);
      toast.success(`Switched to booking: #${jobId.slice(0, 8)}`);
      return;
    }
    const selected = SAMPLE_EXECUTION_JOBS[jobId];
    if (selected) {
      setJob(selected);
      setTimerSeconds(0);
      setTimerRunning(selected.stage === "in_progress");
      toast.success(`Switched to job: ${selected.serviceTitle}`);
    }
  };

  const activeIndex = STAGES.findIndex((s) => s.id === job.stage);

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6 lg:gap-8">
        {/* Navigation Breadcrumb and Job Switcher Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/provider/jobs"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-white/5"
            >
              <FiArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Execution Workflow
                </span>
                <span className="text-slate-300 dark:text-neutral-700">•</span>
                <span className="text-xs text-slate-500 dark:text-neutral-400">
                  Job #{job.id.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-neutral-50 sm:text-2xl">
                {job.serviceTitle}
              </h1>
            </div>
          </div>

          {/* Quick Controls: Job Switcher & Contact Triggers */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Job Switcher Dropdown */}
            <select
              value={job.id}
              onChange={(e) => handleSwitchJob(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200"
            >
              {bookingsQuery.data && bookingsQuery.data.length > 0 ? (
                bookingsQuery.data.map((b) => (
                  <option key={b.id} value={b.id}>
                    Booking #{b.id.slice(0, 8)} ({b.status})
                  </option>
                ))
              ) : (
                <>
                  <option value="job-4">Job 4: Water Purifier (Navigation)</option>
                  <option value="job-3">Job 3: Geyser Repair (Arrived)</option>
                  <option value="job-2">Job 2: Tap Repair (In Progress)</option>
                </>
              )}
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCallModalOpen(true)}
              className="h-10 gap-1.5 rounded-xl border-emerald-200 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300"
            >
              <FiPhone className="h-3.5 w-3.5" /> Call
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setChatModalOpen(true)}
              className="h-10 gap-1.5 rounded-xl border-indigo-200 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-500/30 dark:text-indigo-300"
            >
              <FiMessageSquare className="h-3.5 w-3.5" /> Chat
            </Button>
          </div>
        </div>

        {/* Clear 5-Step Execution Workflow Stepper */}
        <nav
          aria-label="Job execution workflow progress"
          className="overflow-x-auto pb-1"
        >
          <div className="flex min-w-[620px] items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/80 p-2 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80">
            {STAGES.map((stg, idx) => {
              const isCurrent = job.stage === stg.id;
              const isPast = idx < activeIndex;
              const Icon = stg.icon;

              return (
                <button
                  key={stg.id}
                  type="button"
                  onClick={() => handleStageSelect(stg.id)}
                  className={`group relative flex flex-1 items-center justify-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    isCurrent
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20"
                      : isPast
                      ? "bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-white/10 dark:text-neutral-200"
                      : "text-slate-500 hover:bg-slate-50 dark:text-neutral-400 dark:hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-extrabold ${
                      isCurrent
                        ? "bg-white/20 text-white"
                        : isPast
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-neutral-400"
                    }`}
                  >
                    {isPast ? <FiCheck className="h-3.5 w-3.5" /> : idx + 1}
                  </span>

                  <span className="truncate">{stg.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* ACTIVE STAGE CONTENT ROUTER */}
        <div>
          {/* Stage 1: NAVIGATION */}
          {job.stage === "navigation" && (
            <NavigationSection
              job={job}
              onMarkArrived={handleMarkArrived}
              onOpenCall={() => setCallModalOpen(true)}
              onOpenChat={() => setChatModalOpen(true)}
            />
          )}

          {/* Stage 2: ARRIVED */}
          {job.stage === "arrived" && (
            <ArrivedSection
              job={job}
              onStartService={() => handleStageSelect("start_service")}
              onOpenCall={() => setCallModalOpen(true)}
              onOpenChat={() => setChatModalOpen(true)}
              onBackToNavigation={() => handleStageSelect("navigation")}
            />
          )}

          {/* Stage 3: START SERVICE */}
          {job.stage === "start_service" && (
            <StartServiceSection
              job={job}
              onConfirmStartService={handleStartService}
              onOpenCall={() => setCallModalOpen(true)}
              onOpenChat={() => setChatModalOpen(true)}
            />
          )}

          {/* Stage 4: IN PROGRESS (Upload Before/After Images & Add Parts/Materials) */}
          {job.stage === "in_progress" && (
            <div className="flex flex-col gap-6">
              {/* Active Service In-Progress Status Bar */}
              <Card className="rounded-3xl border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 shadow-lg shadow-indigo-500/10 dark:border-indigo-500/30 dark:from-indigo-950/20 dark:via-neutral-900 dark:to-violet-950/20">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
                      <FiTool className="h-6 w-6 animate-pulse" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-neutral-50 sm:text-xl">
                          Service Is In Progress
                        </h2>
                        <Badge className="bg-emerald-600 px-2.5 text-xs text-white">
                          Active Work
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-neutral-400">
                        Customer: {job.customer.name} • Base Rate: ₹{job.basePrice}
                      </p>
                    </div>
                  </div>

                  {/* Stopwatch Timer & Complete CTA */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-2xl border border-indigo-200 bg-white px-4 py-2 shadow-sm dark:border-white/10 dark:bg-neutral-800">
                      <FiClock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <div className="text-left">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Elapsed
                        </p>
                        <p className="font-mono text-base font-extrabold text-slate-900 dark:text-neutral-50">
                          {formatTimer(timerSeconds)}
                        </p>
                      </div>
                    </div>

                    <Button
                      onClick={() => setCompletionModalOpen(true)}
                      className="h-12 gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 font-bold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-500"
                    >
                      <FiCheckCircle className="h-5 w-5" />
                      Finish & Invoice
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Requirement: UPLOAD BEFORE/AFTER IMAGES */}
              <ImageUploadManager
                images={job.images}
                onAddImage={handleAddImage}
                onDeleteImage={handleDeleteImage}
                onReplaceImage={handleReplaceImage}
              />

              {/* Requirement: ADD PARTS / MATERIALS */}
              <MaterialsManager
                materials={job.materials}
                baseServicePrice={job.basePrice}
                onAddMaterial={handleAddMaterial}
                onEditMaterial={handleEditMaterial}
                onRemoveMaterial={handleRemoveMaterial}
              />
            </div>
          )}

          {/* Stage 5: COMPLETED */}
          {job.stage === "completed" && (
            <Card className="flex flex-col items-center rounded-3xl border-emerald-200/80 bg-white/90 p-8 text-center shadow-xl shadow-emerald-500/10 backdrop-blur-xl sm:p-12 dark:border-emerald-500/20 dark:bg-neutral-900/90">
              <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600 shadow-xl dark:bg-emerald-500/20 dark:text-emerald-300">
                <FiCheckCircle className="h-10 w-10" />
              </span>

              <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-neutral-50 sm:text-3xl">
                Job Successfully Completed!
              </h2>
              <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-neutral-300">
                Service has been executed, before/after photos are verified, and the itemized invoice is ready.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                  <span className="text-xs text-slate-400">Total Duration</span>
                  <p className="mt-1 text-base font-bold text-slate-800 dark:text-neutral-200">
                    {formatTimer(timerSeconds)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                  <span className="text-xs text-slate-400">Photos Uploaded</span>
                  <p className="mt-1 text-base font-bold text-indigo-600 dark:text-indigo-400">
                    {job.images.length} Photos
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                  <span className="text-xs text-slate-400">Parts Used</span>
                  <p className="mt-1 text-base font-bold text-indigo-600 dark:text-indigo-400">
                    {job.materials.length} Items
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                  <span className="text-xs text-emerald-700 dark:text-emerald-400">
                    Total Amount
                  </span>
                  <p className="mt-1 text-base font-extrabold text-emerald-700 dark:text-emerald-300">
                    ₹
                    {job.basePrice +
                      job.materials.reduce((acc, m) => acc + m.total, 0) +
                      Math.round(
                        job.materials.reduce((acc, m) => acc + m.total, 0) * 0.18
                      )}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  onClick={() => setCompletionModalOpen(true)}
                  className="h-12 gap-2 rounded-2xl bg-indigo-600 px-6 font-bold text-white shadow-lg hover:bg-indigo-700"
                >
                  View Invoice Details
                </Button>
                <Link
                  href="/provider/jobs"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-6 font-semibold transition hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
                >
                  Back to Jobs Schedule
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => handleStageSelect("navigation")}
                  className="h-12 gap-2 rounded-2xl text-xs font-semibold text-slate-500"
                >
                  <FiRotateCcw className="h-4 w-4" /> Reset Workflow Demo
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Global Modals */}
        <CallCustomerModal
          open={callModalOpen}
          customer={job.customer}
          onClose={() => setCallModalOpen(false)}
        />

        <ChatCustomerModal
          open={chatModalOpen}
          customer={job.customer}
          onClose={() => setChatModalOpen(false)}
        />

        <JobCompletionModal
          open={completionModalOpen}
          job={job}
          elapsedSeconds={timerSeconds}
          onClose={() => setCompletionModalOpen(false)}
          onFinishJob={handleFinishJob}
        />
      </div>
    </ProviderLayout>
  );
}
