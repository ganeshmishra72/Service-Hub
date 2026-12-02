// components/provider/ProviderDashboard.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiArrowRight,
  FiBriefcase,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiDroplet,
  FiInbox,
  FiMapPin,
  FiMoon,
  FiPower,
  FiShield,
  FiStar,
  FiSun,
  FiSunrise,
  FiTool,
  FiTrendingUp,
  FiX,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";
import { useAcceptBooking, useProviderBookings, useRejectBooking } from "@/hooks/BookingHooks";
import { useMyProviderProfile } from "@/hooks/ProviderHooks";
import { useProviderKycSummary } from "@/hooks/KycHooks";
import {
  useProviderMatchingAvailability,
  useUpdateProviderMatchingAvailability,
} from "@/hooks/MatchingHooks";
import { useProviderRating } from "@/hooks/ReviewHooks";
import type { BookingResponse } from "@/types/booking";
import axios from "axios";
import toast from "react-hot-toast";

interface ProviderDashboardProps {
  providerName?: string;
}

interface StatItem {
  label: string;
  value: string;
  hint: string;
  icon: IconType;
  accent: string;
}

interface JobRequest {
  id: string;
  title: string;
  category: string;
  distance: string;
  posted: string;
  icon: IconType;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

function getGreeting(): { text: string; icon: IconType } {
  const hour = new Date().getHours();
  if (hour < 12) return { text: "Good Morning", icon: FiSunrise };
  if (hour < 17) return { text: "Good Afternoon", icon: FiSun };
  return { text: "Good Evening", icon: FiMoon };
}

export default function ProviderDashboard({
  providerName,
}: ProviderDashboardProps) {
  const bookingsQuery = useProviderBookings();
  const profileQuery = useMyProviderProfile();
  const kycSummaryQuery = useProviderKycSummary();
  const availabilityQuery = useProviderMatchingAvailability();
  const availabilityMutation = useUpdateProviderMatchingAvailability();
  const acceptMutation = useAcceptBooking();
  const rejectMutation = useRejectBooking();

  const profile = profileQuery.data ?? null;
  const displayName =
    providerName ??
    (profile ? `${profile.firstName} ${profile.lastName}`.trim() : null) ??
    "Provider";
  const online = availabilityQuery.data?.isOnline ?? false;
  const ratingQuery = useProviderRating(profile?.id ?? null);

  const ACTIONABLE = useMemo(
    () => new Set(["REQUESTED", "MATCHING", "PROVIDER_ASSIGNED"]),
    []
  );
  const myBookings = useMemo(() => bookingsQuery.data ?? [], [bookingsQuery.data]);
  const requests = useMemo(
    () => myBookings.filter((b) => ACTIONABLE.has(b.status)),
    [myBookings, ACTIONABLE]
  );
  const assigned = useMemo(
    () => myBookings.filter((b) => !ACTIONABLE.has(b.status)),
    [myBookings, ACTIONABLE]
  );

  const todayStart = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }, []);
  const todaysJobs = useMemo(
    () => assigned.filter((b) => new Date(b.scheduledAt).getTime() >= todayStart),
    [assigned, todayStart]
  );
  const completedList = useMemo(
    () => assigned.filter((b) => b.status === "COMPLETED"),
    [assigned]
  );
  const todaysEarnings = useMemo(
    () =>
      completedList
        .filter((b) => new Date(b.updatedAt).getTime() >= todayStart)
        .reduce((s, b) => s + (b.finalPrice ?? b.estimatedPrice ?? 0), 0),
    [completedList, todayStart]
  );
  const averageRating = ratingQuery.data?.averageRating ?? 0;
  const totalReviews = ratingQuery.data?.totalReviews ?? 0;

  const stats: StatItem[] = [
    {
      label: "Today's Jobs",
      value: String(todaysJobs.length),
      hint: "Scheduled for today",
      icon: FiBriefcase,
      accent: "from-indigo-500 to-violet-600 shadow-indigo-500/30",
    },
    {
      label: "Completed",
      value: String(completedList.length),
      hint: "Finished services",
      icon: FiCheckCircle,
      accent: "from-emerald-500 to-teal-600 shadow-emerald-500/30",
    },
    {
      label: "Today's Recorded",
      value: `₹${todaysEarnings.toLocaleString("en-IN")}`,
      hint: "Booking prices, not payouts",
      icon: FiDollarSign,
      accent: "from-amber-500 to-orange-600 shadow-amber-500/30",
    },
    {
      label: "Rating",
      value: totalReviews > 0 ? averageRating.toFixed(1) : "New",
      hint: totalReviews > 0 ? `${totalReviews} review(s)` : "No reviews yet",
      icon: FiStar,
      accent: "from-rose-500 to-pink-600 shadow-rose-500/30",
    },
  ];

  const [pendingId, setPendingId] = useState<string | null>(null);

  const greeting = useMemo(() => getGreeting(), []);
  const GreetingIcon = greeting.icon;

  const total = assigned.length;
  const doneCount = completedList.length;
  const progress = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  const backendError = (error: unknown, fallback: string): string =>
    axios.isAxiosError(error)
      ? ((error.response?.data as { message?: string } | undefined)?.message || fallback)
      : fallback;

  const handleToggleOnline = (): void => {
    if (availabilityMutation.isPending) return;
    const next = !online;
    availabilityMutation.mutate(
      { online: next, available: next },
      {
        onSuccess: () => toast.success(next ? "You are online" : "You are offline"),
        onError: (error) => toast.error(backendError(error, "Could not update status")),
      }
    );
  };

  const handleRespond = (booking: BookingResponse, action: "accept" | "decline"): void => {
    if (pendingId) return;
    setPendingId(booking.id);
    const settled = () => setPendingId(null);
    if (action === "accept") {
      acceptMutation.mutate(booking.id, {
        onSuccess: () => {
          toast.success("Booking accepted");
          settled();
        },
        onError: (error) => {
          toast.error(backendError(error, "Could not accept booking"));
          settled();
        },
      });
    } else {
      rejectMutation.mutate(
        { id: booking.id },
        {
          onSuccess: () => {
            toast.success("Booking rejected");
            settled();
          },
          onError: (error) => {
            toast.error(backendError(error, "Could not reject booking"));
            settled();
          },
        }
      );
    }
  };

  return (
    <ProviderLayout>
      <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 lg:gap-8"
    >
      {/* Greeting + status */}
      <motion.section
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 blur-2xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-neutral-400">
              <GreetingIcon className="h-4 w-4 text-amber-500" />
              Here is your day at a glance
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {greeting.text},{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                {displayName}
              </span>
            </h1>
          </div>

          <motion.button
            type="button"
            role="switch"
            aria-checked={online}
            aria-label={online ? "Go offline" : "Go online"}
            onClick={handleToggleOnline}
            disabled={availabilityMutation.isPending}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className={`group flex min-h-12 items-center gap-3 self-start rounded-full border px-4 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:self-auto dark:focus-visible:ring-offset-neutral-900 ${
              online
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-neutral-400"
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {online && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              )}
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  online ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
            </span>
            {online ? "ONLINE" : "OFFLINE"}
            <span
              className={`relative flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                online ? "bg-emerald-500" : "bg-slate-300 dark:bg-neutral-700"
              }`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
                className={`flex h-5 w-5 items-center justify-center rounded-full bg-white text-slate-600 shadow ${
                  online ? "ml-auto" : "ml-0"
                }`}
              >
                <FiPower className="h-3 w-3" />
              </motion.span>
            </span>
          </motion.button>
        </div>
      </motion.section>

      {/* Live KYC Verification Summary */}
      <motion.section variants={itemVariants}>
        <Card className="border-slate-200/70 bg-white/85 p-5 shadow-md backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/75">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                <FiShield className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    KYC &amp; Identity Verification
                  </h2>
                  <Badge
                    className={
                      (kycSummaryQuery.data?.verificationStatus || profile?.verificationStatus) === "VERIFIED"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                        : (kycSummaryQuery.data?.verificationStatus || profile?.verificationStatus) === "REJECTED"
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    }
                  >
                    {kycSummaryQuery.data?.verificationStatus || profile?.verificationStatus || "PENDING"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                  {kycSummaryQuery.isLoading
                    ? "Loading KYC verification summary..."
                    : kycSummaryQuery.data
                    ? `${kycSummaryQuery.data.uploadedCount} uploaded · ${kycSummaryQuery.data.verifiedCount} verified · ${kycSummaryQuery.data.pendingCount} pending · ${kycSummaryQuery.data.rejectedCount} rejected${
                        kycSummaryQuery.data.missingRequiredDocuments.length > 0
                          ? ` · Missing: ${kycSummaryQuery.data.missingRequiredDocuments.join(", ")}`
                          : ""
                      }`
                    : "Upload Aadhaar & PAN documents to complete partner KYC verification."}
                </p>
                {kycSummaryQuery.data && kycSummaryQuery.data.documents.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {kycSummaryQuery.data.documents.map((doc) => (
                      <Badge
                        key={doc.id}
                        variant="outline"
                        className="text-[10px] font-medium"
                      >
                        {doc.documentLabel}: {doc.status}
                      </Badge>
                    ))}
                  </div>
                )}
                {kycSummaryQuery.data?.documents
                  .filter((d) => d.status === "REJECTED" && d.reviewNotes)
                  .map((d) => (
                    <p key={d.id} className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {d.documentLabel}: {d.reviewNotes}
                    </p>
                  ))}
              </div>
            </div>
            <Link
              href="/provider/verification"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow hover:bg-indigo-700"
            >
              Manage KYC Documents
              <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>
      </motion.section>

      {/* Stats */}
      <motion.section
        variants={containerVariants}
        aria-label="Today's summary"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            >
              <Card className="relative h-full gap-4 overflow-hidden rounded-2xl border-slate-200/70 bg-white/80 p-4 shadow-lg shadow-slate-200/40 backdrop-blur-xl sm:p-5 lg:p-6 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${stat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500 sm:text-sm dark:text-neutral-400">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-neutral-400">
                    <FiTrendingUp className="h-3 w-3 text-emerald-500" />
                    {stat.hint}
                  </p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Requests + progress */}
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
        <motion.section
          variants={itemVariants}
          aria-labelledby="new-requests-heading"
          className="lg:col-span-2"
        >
          <Card className="gap-0 overflow-hidden rounded-3xl border-slate-200/70 bg-white/80 p-0 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 p-5 sm:p-6 dark:border-white/10">
              <div className="flex items-center gap-3">
                <h2
                  id="new-requests-heading"
                  className="text-lg font-semibold tracking-tight sm:text-xl"
                >
                  New Requests
                </h2>
                <Badge className="rounded-full bg-indigo-100 px-2.5 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {requests.length}
                </Badge>
              </div>
              <Button
            
                variant="ghost"
                className="h-10 gap-1.5 rounded-xl text-sm font-medium text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
              >
                <Link href="/provider/jobs">
                  View all
                  <FiArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div
              className={`transition-opacity ${
                online ? "opacity-100" : "pointer-events-none opacity-50"
              }`}
            >
              <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
                <AnimatePresence initial={false} mode="popLayout">
                  {bookingsQuery.isLoading && (
                    <li className="p-6 text-center text-sm text-slate-500">
                      Loading requests...
                    </li>
                  )}
                  {bookingsQuery.isError && (
                    <li className="p-6 text-center">
                      <p className="text-sm font-semibold text-rose-600">Could not load requests.</p>
                      <button onClick={() => bookingsQuery.refetch()} className="mt-2 text-xs font-bold text-indigo-600 underline">
                        Try again
                      </button>
                    </li>
                  )}
                  {requests.map((req) => {
                    const busy = pendingId === req.id;
                    const assignedToMe = !!profile?.id && req.providerId === profile.id;
                    const scheduled = new Date(req.scheduledAt);
                    return (
                      <motion.li
                        key={req.id}
                        layout
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, transition: { duration: 0.25 } }}
                        className="group flex flex-col gap-4 p-5 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:p-6 dark:hover:bg-white/[0.03]"
                      >
                        <div className="flex flex-1 items-center gap-4">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                            <FiTool className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 space-y-1">
                            <p className="truncate text-base font-semibold">
                              {req.problemDescription?.slice(0, 48) || "Service request"}
                            </p>
                            <p className="truncate text-sm text-slate-500 dark:text-neutral-400">
                              Status: {req.status.replaceAll("_", " ")}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-neutral-400">
                              <span className="flex items-center gap-1">
                                <FiMapPin className="h-3.5 w-3.5 text-indigo-500" />
                                Address {req.addressId.slice(0, 8)}
                              </span>
                              <span className="flex items-center gap-1">
                                <FiClock className="h-3.5 w-3.5" />
                                {Number.isNaN(scheduled.getTime())
                                  ? "—"
                                  : scheduled.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:shrink-0">
                          {assignedToMe && (
                          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                            <Button
                              variant="outline"
                              disabled={busy || !online}
                              onClick={() => handleRespond(req, "decline")}
                              aria-label={`Decline booking ${req.id.slice(0, 8)}`}
                              className="h-11 gap-1.5 rounded-xl border-slate-200 px-4 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                            >
                              <FiX className="h-4 w-4" />
                              Decline
                            </Button>
                          </motion.div>
                          )}
                          <motion.div
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="flex-1 sm:flex-none"
                          >
                            <Button
                              disabled={busy || !online}
                              onClick={() => handleRespond(req, "accept")}
                              aria-label={`Accept booking ${req.id.slice(0, 8)}`}
                              className="h-11 w-full gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-500 hover:to-violet-500 sm:w-auto"
                            >
                              {busy ? (
                                <motion.span
                                  animate={{ rotate: 360 }}
                                  transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                                  className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                                />
                              ) : (
                                <FiCheck className="h-4 w-4" />
                              )}
                              Accept
                            </Button>
                          </motion.div>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>

              {requests.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-3 px-6 py-14 text-center"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
                    <FiInbox className="h-6 w-6" />
                  </span>
                  <p className="text-base font-semibold">You are all caught up</p>
                  <p className="max-w-xs text-sm text-slate-500 dark:text-neutral-400">
                    New service requests near you will appear here.
                  </p>
                </motion.div>
              )}
            </div>

            {!online && (
              <output
                aria-live="polite"
                className="flex items-center gap-2 border-t border-slate-200/70 bg-amber-50 px-6 py-3 text-sm text-amber-700 dark:border-white/10 dark:bg-amber-500/10 dark:text-amber-300"
              >
                <FiPower className="h-4 w-4" />
                You are offline. Go online to receive and accept requests.
              </output>
            )}
          </Card>
        </motion.section>

        {/* Progress panel */}
        <motion.aside
          variants={itemVariants}
          aria-label="Daily progress"
          className="flex flex-col gap-6"
        >
          <Card className="items-center gap-5 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
            <div className="flex w-full items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">
                Daily Progress
              </h2>
              <Badge className="rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300">
                {progress}%
              </Badge>
            </div>

            <div
              className="relative flex h-40 w-40 items-center justify-center"
              role="img"
              aria-label={`${doneCount} of ${total} jobs completed`}
            >
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  strokeWidth="10"
                  className="stroke-slate-200 dark:stroke-white/10"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  className="stroke-indigo-500"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{
                    strokeDashoffset: circumference * (1 - (total > 0 ? doneCount / total : 0)),
                  }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-semibold tracking-tight">
                  {doneCount}/{total}
                </span>
                <span className="text-xs text-slate-500 dark:text-neutral-400">
                  jobs done
                </span>
              </div>
            </div>

            <p className="text-center text-sm text-slate-500 dark:text-neutral-400">
              {total === 0
                ? "Accept your first booking to get started."
                : "Live progress across your assigned bookings."}
            </p>
          </Card>

          <Card className="gap-4 rounded-3xl border-0 bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-indigo-500/30">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white/80">
                Today&apos;s Recorded
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <FiDollarSign className="h-4 w-4" />
              </span>
            </div>
            <p className="text-4xl font-semibold tracking-tight">₹{todaysEarnings.toLocaleString("en-IN")}</p>
            <Button
        
              variant="secondary"
              className="h-11 w-full gap-2 rounded-xl bg-white/15 text-white backdrop-blur hover:bg-white/25"
            >
              <Link href="/provider/earnings">
                View earnings
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Card>
        </motion.aside>
      </div>
    </motion.div>
    </ProviderLayout>
  );
}