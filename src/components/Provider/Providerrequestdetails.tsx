// components/provider/ProviderRequestDetails.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiClock,
  FiDollarSign,
  FiImage,
  FiInfo,
  FiMapPin,
  FiStar,
  FiUser,
  FiVideo,
  FiX,
} from "react-icons/fi";
import { MdAutoAwesome } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";
import { ErrorState, SkeletonList } from "./Common/StateViews";
import {
  RejectConfirmDialog,
  type ServiceRequest,
} from "./Providerrequests";
import { useAcceptBooking, useBooking, useRejectBooking } from "@/hooks/BookingHooks";
import { useMyProviderProfile } from "@/hooks/ProviderHooks";
import { isUuid } from "@/lib/funnel-params";
import type { BookingResponse } from "@/types/booking";
import { FiTool } from "react-icons/fi";

interface ProviderRequestDetailsProps {
  requestId: string;
}

function toServiceRequest(booking: BookingResponse): ServiceRequest {
  const scheduled = new Date(booking.scheduledAt);
  const price = booking.estimatedPrice ?? booking.finalPrice;
  return {
    id: booking.id,
    customer: `Customer ${booking.customerId.slice(0, 8)}`,
    customerRating: 0,
    customerJobs: 0,
    memberSince: "—",
    service: booking.problemDescription?.slice(0, 48) || "Service request",
    problem: booking.problemDescription || "Service request",
    description:
      booking.problemDescription ||
      `Booking ${booking.id.slice(0, 8)} · status ${booking.status}`,
    media: booking.problemImageUrl
      ? [{ id: "m1", kind: "image", label: "Problem photo", src: booking.problemImageUrl }]
      : [],
    address: `Address ${booking.addressId.slice(0, 8)}`,
    distance: "—",
    date: Number.isNaN(scheduled.getTime())
      ? "—"
      : scheduled.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    time: Number.isNaN(scheduled.getTime())
      ? "—"
      : scheduled.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
    postedAgo: `Status: ${booking.status}`,
    estimatedPrice: price === null || price === undefined ? "Price on inspection" : `₹${price}`,
    specialInstructions: `Booking status: ${booking.status}`,
    icon: FiTool,
  };
}

function backendErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message || fallback
    );
  }
  return fallback;
}

interface ProviderRequestDetailsProps {
  requestId: string;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function ProviderRequestDetails({
  requestId,
}: ProviderRequestDetailsProps) {
  const router = useRouter();
  const validId = isUuid(requestId) ? requestId : null;
  const bookingQuery = useBooking(validId);
  const acceptMutation = useAcceptBooking();
  const rejectMutation = useRejectBooking();
  const { data: myProfile } = useMyProviderProfile();

  const request: ServiceRequest | undefined = useMemo(
    () =>
      bookingQuery.data
        ? {
            ...toServiceRequest(bookingQuery.data),
            assignedToMe: !!myProfile?.id && bookingQuery.data.providerId === myProfile.id,
          }
        : undefined,
    [bookingQuery.data, myProfile?.id]
  );

  const [accepted, setAccepted] = useState<boolean>(false);
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);
  const [rejectOpen, setRejectOpen] = useState<boolean>(false);

  const handleAccept = (): void => {
    if (busy || !validId) return;
    setBusy("accept");
    acceptMutation.mutate(validId, {
      onSuccess: () => {
        setBusy(null);
        setAccepted(true);
        toast.success("Booking accepted");
      },
      onError: (error) => {
        setBusy(null);
        toast.error(backendErrorMessage(error, "Could not accept booking"));
      },
    });
  };

  const handleRejectConfirm = (reason: string): void => {
    if (busy || !validId) return;
    setBusy("reject");
    rejectMutation.mutate(
      { id: validId, reason },
      {
        onSuccess: () => {
          setBusy(null);
          setRejectOpen(false);
          toast.success("Booking rejected");
          router.push("/provider/jobs");
        },
        onError: (error) => {
          setBusy(null);
          toast.error(backendErrorMessage(error, "Could not reject booking"));
        },
      }
    );
  };

  /* ── Invalid id ── */
  if (!validId) {
    return (
      <ProviderLayout>
        <ErrorState
          title="Invalid booking reference"
          description="This link does not contain a valid booking ID. Open the request from the New Requests list."
          errorCode="ERR_INVALID_BOOKING_ID"
          onRetry={() => router.push("/provider/request")}
        />
      </ProviderLayout>
    );
  }

  /* ── Loading / error ── */
  if (bookingQuery.isLoading) {
    return (
      <ProviderLayout>
        <SkeletonList count={2} />
      </ProviderLayout>
    );
  }

  if (bookingQuery.isError) {
    return (
      <ProviderLayout>
        <ErrorState
          title="Could not load request"
          description="The booking service is unreachable or this booking no longer exists."
          errorCode="ERR_REQUEST_UNAVAILABLE"
          onRetry={() => bookingQuery.refetch()}
        />
      </ProviderLayout>
    );
  }

  /* ── Not found ── */
  if (!request) {
    return (
      <ProviderLayout>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
            <FiInfo className="h-6 w-6" />
          </span>
          <p className="text-lg font-semibold">Request not found</p>
          <p className="max-w-xs text-sm text-slate-500 dark:text-neutral-400">
            The request you are looking for does not exist or has already been
            handled.
          </p>
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="mt-2 gap-2 rounded-xl"
          >
            <FiArrowLeft className="h-4 w-4" />
            Go back
          </Button>
        </div>
      </ProviderLayout>
    );
  }

  const Icon = request.icon;

  return (
    <ProviderLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6 lg:gap-8"
      >
        {/* Header */}
        <motion.div
          variants={itemVariants}
          className="flex items-center gap-4"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="h-11 w-11 shrink-0 rounded-xl"
            aria-label="Go back"
          >
            <FiArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
              Request Details
            </h1>
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              {request.postedAgo}
            </p>
          </div>
        </motion.div>

        {/* Accepted banner */}
        <AnimatePresence>
          {accepted && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 dark:border-emerald-400/20 dark:bg-emerald-500/10"
              role="status"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <FiCheck className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                Request accepted! It has been added to your schedule.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          {/* Main details */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col gap-6 lg:col-span-2"
          >
            {/* Service info */}
            <Card className="gap-5 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold tracking-tight">
                      {request.service}
                    </h2>
                    <Badge className="rounded-full bg-indigo-600 px-2.5 text-white hover:bg-indigo-600">
                      New
                    </Badge>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-neutral-400">
                    <FiUser className="h-4 w-4" />
                    {request.customer}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-base font-semibold">{request.problem}</p>
                <p className="text-sm text-slate-600 dark:text-neutral-300">
                  {request.description}
                </p>
              </div>

              {request.specialInstructions && (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-3.5 dark:border-amber-400/20 dark:bg-amber-500/10">
                  <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                  <p className="text-sm text-amber-900 dark:text-amber-100">
                    <span className="font-semibold">Special instructions: </span>
                    {request.specialInstructions}
                  </p>
                </div>
              )}
            </Card>

            {/* AI Analysis */}
            {request.ai && (
              <motion.div variants={itemVariants}>
                <Card className="gap-4 rounded-3xl border-violet-200/70 bg-violet-50/70 p-6 shadow-xl shadow-violet-200/30 backdrop-blur-xl dark:border-violet-400/20 dark:bg-violet-500/10 dark:shadow-black/20">
                  <div className="flex items-center gap-2">
                    <MdAutoAwesome className="h-5 w-5 text-violet-600 dark:text-violet-300" />
                    <h3 className="font-semibold text-violet-900 dark:text-violet-100">
                      AI Analysis
                    </h3>
                    <Badge className="ml-auto rounded-full bg-violet-200 px-2.5 text-violet-800 hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-300">
                      {request.ai.confidence}% confidence
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-violet-900 dark:text-violet-100">
                      {request.ai.problem}
                    </p>
                    <p className="text-sm text-violet-800 dark:text-violet-200">
                      {request.ai.summary}
                    </p>
                  </div>

                  {request.ai.likelyParts.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                        Likely parts needed
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {request.ai.likelyParts.map((part) => (
                          <span
                            key={part}
                            className="rounded-full border border-violet-200 bg-white/60 px-3 py-1 text-xs font-medium text-violet-800 dark:border-violet-400/30 dark:bg-violet-500/10 dark:text-violet-200"
                          >
                            {part}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            )}

            {/* Media */}
            {request.media.length > 0 && (
              <motion.div variants={itemVariants}>
                <Card className="gap-4 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                  <h3 className="font-semibold">Customer Uploads</h3>
                  <ul
                    aria-label="Customer uploads"
                    className="grid grid-cols-3 gap-3 sm:grid-cols-4"
                  >
                    {request.media.map((item) => (
                      <li
                        key={item.id}
                        title={item.label}
                        className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-slate-400 ring-1 ring-slate-200 dark:bg-white/5 dark:text-neutral-500 dark:ring-white/10"
                      >
                        {item.src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.src}
                            alt={item.label}
                            className="h-full w-full object-cover"
                          />
                        ) : item.kind === "video" ? (
                          <div className="flex flex-col items-center gap-1">
                            <FiVideo className="h-6 w-6" />
                            <span className="text-[10px]">{item.label}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <FiImage className="h-6 w-6" />
                            <span className="text-[10px]">{item.label}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.div>
            )}
          </motion.div>

          {/* Sidebar */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col gap-6"
          >
            {/* Customer info */}
            <Card className="gap-4 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
              <h3 className="font-semibold">Customer</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                    <FiUser className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{request.customer}</p>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Member since {request.memberSince}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <FiStar className="h-4 w-4 text-amber-500" />
                  <span className="font-semibold">{request.customerRating}</span>
                  <span className="text-slate-500 dark:text-neutral-400">
                    · {request.customerJobs} jobs
                  </span>
                </div>
              </div>
            </Card>

            {/* Job details */}
            <Card className="gap-4 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
              <h3 className="font-semibold">Job Details</h3>
              <dl className="flex flex-col gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                      Location
                    </dt>
                    <dd className="font-medium text-slate-900 dark:text-neutral-100">
                      {request.address}
                    </dd>
                    <dd className="text-xs text-slate-500 dark:text-neutral-400">
                      {request.distance} away
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FiCalendar className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                      Scheduled
                    </dt>
                    <dd className="font-medium text-slate-900 dark:text-neutral-100">
                      {request.date}, {request.time}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FiClock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                      Posted
                    </dt>
                    <dd className="text-slate-700 dark:text-neutral-200">
                      {request.postedAgo}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FiDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                      Estimated price
                    </dt>
                    <dd className="font-semibold text-slate-900 dark:text-neutral-100">
                      {request.estimatedPrice}
                    </dd>
                  </div>
                </div>
              </dl>
            </Card>

            {/* Actions */}
            {!accepted && (
              <Card className="gap-3 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                <h3 className="font-semibold">Respond</h3>
                <motion.div
                  whileHover={{ scale: busy ? 1 : 1.02 }}
                  whileTap={{ scale: busy ? 1 : 0.97 }}
                >
                  <Button
                    type="button"
                    disabled={busy !== null}
                    aria-busy={busy === "accept"}
                    onClick={handleAccept}
                    className="h-14 w-full gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-base font-bold tracking-wide text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-500"
                  >
                    {busy === "accept" ? (
                      <motion.span
                        aria-hidden
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.8,
                          ease: "linear",
                        }}
                        className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white"
                      />
                    ) : (
                      <FiCheck className="h-5 w-5" />
                    )}
                    ACCEPT
                  </Button>
                </motion.div>
                {request.assignedToMe ? (
                <motion.div
                  whileHover={{ scale: busy ? 1 : 1.02 }}
                  whileTap={{ scale: busy ? 1 : 0.97 }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy !== null}
                    onClick={() => setRejectOpen(true)}
                    className="h-14 w-full gap-2 rounded-2xl border-2 border-rose-200 text-base font-bold tracking-wide text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                  >
                    <FiX className="h-5 w-5" />
                    REJECT
                  </Button>
                </motion.div>
                ) : (
                  <p className="rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-500 dark:bg-white/5 dark:text-neutral-400">
                    Open request — accept it to respond. Only assigned bookings can be rejected.
                  </p>
                )}
              </Card>
            )}
          </motion.div>
        </div>
      </motion.div>

      <RejectConfirmDialog
        open={rejectOpen}
        customer={request.customer}
        service={request.service}
        loading={busy === "reject"}
        onCancel={() => setRejectOpen(false)}
        onConfirm={handleRejectConfirm}
      />
    </ProviderLayout>
  );
}