// components/provider/ProviderRequests.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiAlertTriangle,
  FiArrowRight,
  FiCheck,
  FiClock,
  FiDollarSign,
  FiDroplet,
  FiImage,
  FiInbox,
  FiMapPin,
  FiTool,
  FiUser,
  FiVideo,
  FiX,
} from "react-icons/fi";
import { MdAutoAwesome } from "react-icons/md";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";
import { ErrorState, SkeletonList } from "./Common/StateViews";
import {
  useAcceptBooking,
  useProviderBookings,
  useRejectBooking,
} from "@/hooks/BookingHooks";
import { useMyProviderProfile } from "@/hooks/ProviderHooks";
import type { BookingResponse } from "@/types/booking";

/* -------------------------------------------------------------------------- */
/* Shared types and mock data (also used by ProviderRequestDetails.tsx)        */
/* -------------------------------------------------------------------------- */

export interface RequestMedia {
  id: string;
  kind: "image" | "video";
  label: string;
  /** Optional URL. A neutral placeholder tile is shown when omitted. */
  src?: string;
  
}

export interface AiAnalysis {
  problem: string;
  confidence: number;
  summary: string;
  likelyParts: string[];
}

export interface ServiceRequest {
  id: string;
  customer: string;
  customerRating: number;
  customerJobs: number;
  memberSince: string;
  service: string;
  problem: string;
  description: string;
  media: RequestMedia[];
  address: string;
  distance: string;
  date: string;
  time: string;
  postedAgo: string;
  estimatedPrice: string;
  specialInstructions: string;
  icon: IconType;
  ai?: AiAnalysis;
  /** True when the booking is assigned to the logged-in provider (reject allowed). */
  assignedToMe?: boolean;
}

export const REQUESTS: ServiceRequest[] = [
  {
    id: "req-1",
    customer: "Neha Verma",
    customerRating: 4.9,
    customerJobs: 12,
    memberSince: "March 2024",
    service: "Plumbing",
    problem: "Kitchen sink leaking",
    description:
      "Water is dripping from under the kitchen sink since last night. The cabinet floor is wet and the leak gets worse when the tap is running.",
    media: [
      { id: "m1", kind: "image", label: "Under the sink" },
      { id: "m2", kind: "image", label: "Pipe joint" },
      { id: "m3", kind: "image", label: "Wet cabinet floor" },
    ],
    address: "Lakeview Apartments, Block B, Flat 304",
    distance: "1.2 km",
    date: "Today",
    time: "02:30 PM",
    postedAgo: "2 min ago",
    estimatedPrice: "₹450 – ₹600",
    specialInstructions:
      "Please call before arriving. Parking is available near the east gate.",
    icon: FiDroplet,
    ai: {
      problem: "Corroded pipe joint under sink",
      confidence: 92,
      summary:
        "Photos show rust and moisture around the trap connection. A worn joint or seal is the most likely source of the leak.",
      likelyParts: ["Trap seal", "Pipe coupling", "Teflon tape"],
    },
  },
  {
    id: "req-2",
    customer: "Amit Joshi",
    customerRating: 4.6,
    customerJobs: 5,
    memberSince: "July 2025",
    service: "Tap Repair",
    problem: "Bathroom tap will not close fully",
    description:
      "The bathroom basin tap keeps dripping even when it is turned off completely. It started a week ago.",
    media: [{ id: "m1", kind: "image", label: "Basin tap" }],
    address: "Green Park Colony, House 18",
    distance: "2.1 km",
    date: "Today",
    time: "04:00 PM",
    postedAgo: "7 min ago",
    estimatedPrice: "₹250 – ₹350",
    specialInstructions: "Ring the bell twice. Dog at home, friendly.",
    icon: FiTool,
  },
  {
    id: "req-3",
    customer: "Priya Nair",
    customerRating: 5.0,
    customerJobs: 21,
    memberSince: "November 2023",
    service: "Leakage Repair",
    problem: "Water seepage from bedroom ceiling",
    description:
      "A damp patch has appeared on the bedroom ceiling and is slowly spreading. The flat above uses the same bathroom line.",
    media: [
      { id: "m1", kind: "image", label: "Ceiling patch" },
      { id: "m2", kind: "image", label: "Close-up" },
      { id: "m3", kind: "video", label: "Walkthrough video" },
    ],
    address: "Orchid Heights, Tower 2, Flat 1102",
    distance: "3.4 km",
    date: "Tomorrow",
    time: "10:00 AM",
    postedAgo: "15 min ago",
    estimatedPrice: "₹700 – ₹900",
    specialInstructions:
      "Society permission is needed for entry. Share the booking ID at the gate.",
    icon: FiDroplet,
    ai: {
      problem: "Water seepage from an upper-floor pipe",
      confidence: 87,
      summary:
        "The stain pattern and spread suggest a slow leak in a concealed pipe above. The source may be outside the customer's flat.",
      likelyParts: ["Concealed pipe section", "Waterproofing sealant"],
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Reject confirmation dialog (shared with ProviderRequestDetails.tsx)         */
/* -------------------------------------------------------------------------- */

const REJECT_REASONS: string[] = [
  "Too far away",
  "Not available at that time",
  "Outside my skills",
  "Other",
];

interface RejectConfirmDialogProps {
  open: boolean;
  customer: string;
  service: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export function RejectConfirmDialog({
  open,
  customer,
  service,
  loading = false,
  onCancel,
  onConfirm,
}: RejectConfirmDialogProps) {
  const [reason, setReason] = useState<string>(REJECT_REASONS[0]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            aria-hidden
            onClick={loading ? undefined : onCancel}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reject-title"
            aria-describedby="reject-desc"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-md space-y-5 rounded-3xl border border-slate-200/70 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20">
                <FiAlertTriangle className="h-5 w-5" />
              </span>
              <div className="space-y-1">
                <h2
                  id="reject-title"
                  className="text-lg font-semibold tracking-tight"
                >
                  Reject this request?
                </h2>
                <p
                  id="reject-desc"
                  className="text-sm text-slate-500 dark:text-neutral-400"
                >
                  {service} for {customer} will be sent to another provider. This
                  cannot be undone.
                </p>
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Reason (optional)</legend>
              <div className="flex flex-wrap gap-2">
                {REJECT_REASONS.map((item) => {
                  const active = reason === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setReason(item)}
                      className={`min-h-10 rounded-full border px-4 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/5"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                autoFocus
                disabled={loading}
                onClick={onCancel}
                className="h-12 rounded-xl px-6"
              >
                Keep request
              </Button>
              <Button
                type="button"
                disabled={loading}
                aria-busy={loading}
                onClick={() => onConfirm(reason)}
                className="h-12 gap-2 rounded-xl bg-rose-600 px-6 text-white shadow-lg shadow-rose-500/30 hover:bg-rose-500"
              >
                {loading ? (
                  <motion.span
                    aria-hidden
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                    className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                  />
                ) : (
                  <FiX className="h-4 w-4" />
                )}
                Yes, reject
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* Real-backend adapter: BookingResponse -> ServiceRequest display model      */
/* Only fields returned by the backend are shown; unavailable fields use     */
/* honest placeholders instead of fabricated data.                           */
/* -------------------------------------------------------------------------- */

const ACTIONABLE_STATUSES = new Set([
  "REQUESTED",
  "MATCHING",
  "PROVIDER_ASSIGNED",
]);

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

function formatSchedule(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

function formatPrice(value: number | null): string {
  if (value === null || value === undefined) return "Price on inspection";
  return `₹${value}`;
}

function toServiceRequest(booking: BookingResponse, myProviderId?: string | null): ServiceRequest {
  const schedule = formatSchedule(booking.scheduledAt);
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
      ? [
          {
            id: "m1",
            kind: "image",
            label: "Problem photo",
            src: booking.problemImageUrl,
          },
        ]
      : [],
    address: `Address ${booking.addressId.slice(0, 8)}`,
    distance: "—",
    date: schedule.date,
    time: schedule.time,
    postedAgo: timeAgo(booking.createdAt),
    estimatedPrice: formatPrice(
      booking.estimatedPrice ?? booking.finalPrice ?? null,
    ),
    specialInstructions: `Booking status: ${booking.status}`,
    icon: FiTool,
    assignedToMe: !!myProviderId && booking.providerId === myProviderId,
  };
}

function backendErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message ||
      fallback
    );
  }
  return fallback;
}

/* -------------------------------------------------------------------------- */
/* New requests list                                                           */
/* -------------------------------------------------------------------------- */

interface ProviderRequestsProps {
  /** Called after a request is accepted, so the schedule can be updated. */
  onAccept?: (request: ServiceRequest) => void;
  /** Reports the number of pending requests (for tab badges). */
  onCountChange?: (count: number) => void;
}

type BusyAction = "accept" | "reject";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function ProviderRequests({
  onAccept,
  onCountChange,
}: ProviderRequestsProps) {
  const {
    data: bookings,
    isLoading,
    isError,
    refetch,
  } = useProviderBookings();
  const acceptMutation = useAcceptBooking();
  const rejectMutation = useRejectBooking();
  const { data: myProfile } = useMyProviderProfile();

  const requests = useMemo<ServiceRequest[]>(
    () =>
      (bookings ?? [])
        .filter((booking) => ACTIONABLE_STATUSES.has(booking.status))
        .map((booking) => toServiceRequest(booking, myProfile?.id)),
    [bookings, myProfile?.id],
  );
  const [busy, setBusy] = useState<{ id: string; action: BusyAction } | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<ServiceRequest | null>(null);

  useEffect(() => {
    onCountChange?.(requests.length);
  }, [requests.length, onCountChange]);

  const handleAccept = (request: ServiceRequest): void => {
    if (busy) return;
    setBusy({ id: request.id, action: "accept" });
    acceptMutation.mutate(request.id, {
      onSuccess: () => {
        toast.success("Booking accepted");
        setBusy(null);
        onAccept?.(request);
      },
      onError: (error) => {
        toast.error(backendErrorMessage(error, "Could not accept booking"));
        setBusy(null);
      },
    });
  };

  const handleRejectConfirm = (reason: string): void => {
    if (busy || !rejectTarget) return;
    const target = rejectTarget;
    setBusy({ id: target.id, action: "reject" });
    rejectMutation.mutate(
      { id: target.id, reason },
      {
        onSuccess: () => {
          toast.success("Booking rejected");
          setBusy(null);
          setRejectTarget(null);
        },
        onError: (error) => {
          toast.error(backendErrorMessage(error, "Could not reject booking"));
          setBusy(null);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <ProviderLayout>
        <SkeletonList count={3} />
      </ProviderLayout>
    );
  }

  if (isError) {
    return (
      <ProviderLayout>
        <ErrorState
          title="Could not load booking requests"
          description="The booking service is unreachable. Check that the backend is running and try again."
          errorCode="ERR_BOOKINGS_UNAVAILABLE"
          onRetry={() => refetch()}
        />
      </ProviderLayout>
    );
  }

  return (
    <ProviderLayout>
        <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6"
    >
      <ul className="flex flex-col gap-6">
        <AnimatePresence initial={false} mode="popLayout">
          {requests.map((req) => {
            const Icon = req.icon;
            const isBusy = busy?.id === req.id;
            const accepting = isBusy && busy?.action === "accept";
            return (
              <motion.li
                key={req.id}
                layout
                variants={itemVariants}
                exit={{ opacity: 0, x: 48, transition: { duration: 0.25 } }}
              >
                <Card className="gap-0 overflow-hidden rounded-3xl border-slate-200/70 bg-white/80 p-0 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
                  <div className="grid lg:grid-cols-[1fr_20rem]">
                    {/* Request information */}
                    <div className="space-y-5 p-5 sm:p-6 lg:p-8">
                      <div className="flex items-start gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                          <Icon className="h-6 w-6" />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-semibold tracking-tight">
                              {req.service}
                            </h3>
                            <Badge className="rounded-full bg-indigo-600 px-2.5 text-white hover:bg-indigo-600">
                              New
                            </Badge>
                            <span className="text-xs text-slate-400 dark:text-neutral-500">
                              {req.postedAgo}
                            </span>
                          </div>
                          <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-neutral-400">
                            <FiUser className="h-4 w-4" />
                            {req.customer}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-base font-semibold">{req.problem}</p>
                        <p className="line-clamp-2 text-sm text-slate-600 dark:text-neutral-300">
                          {req.description}
                        </p>
                      </div>

                      {req.ai && (
                        <div className="flex items-start gap-3 rounded-2xl border border-violet-200/70 bg-violet-50/70 p-3.5 dark:border-violet-400/20 dark:bg-violet-500/10">
                          <MdAutoAwesome className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-300" />
                          <p className="text-sm text-violet-900 dark:text-violet-100">
                            <span className="font-semibold">AI detected: </span>
                            {req.ai.problem}
                            <span className="ml-2 text-xs text-violet-600 dark:text-violet-300">
                              {req.ai.confidence}% match
                            </span>
                          </p>
                        </div>
                      )}

                      <dl className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
                        <div className="flex items-start gap-2">
                          <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                          <div>
                            <dt className="sr-only">Location</dt>
                            <dd className="text-slate-700 dark:text-neutral-200">
                              {req.distance} away
                            </dd>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <FiClock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                          <div>
                            <dt className="sr-only">Requested time</dt>
                            <dd className="text-slate-700 dark:text-neutral-200">
                              {req.date}, {req.time}
                            </dd>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 sm:col-span-2">
                          <FiDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <div>
                            <dt className="sr-only">Estimated price</dt>
                            <dd className="font-semibold text-slate-900 dark:text-neutral-100">
                              {req.estimatedPrice}
                              <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-neutral-400">
                                estimated
                              </span>
                            </dd>
                          </div>
                        </div>
                      </dl>

                      {req.media.length > 0 && (
                        <ul
                          aria-label="Customer uploads"
                          className="flex flex-wrap items-center gap-2"
                        >
                          {req.media.map((item) => (
                            <li
                              key={item.id}
                              title={item.label}
                              className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400 ring-1 ring-slate-200 dark:bg-white/5 dark:text-neutral-500 dark:ring-white/10"
                            >
                              {item.src ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.src}
                                  alt={item.label}
                                  className="h-full w-full object-cover"
                                />
                              ) : item.kind === "video" ? (
                                <FiVideo className="h-5 w-5" aria-label={item.label} />
                              ) : (
                                <FiImage className="h-5 w-5" aria-label={item.label} />
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col justify-center gap-3 border-t border-slate-200/70 bg-slate-50/70 p-5 sm:p-6 lg:border-l lg:border-t-0 lg:p-8 dark:border-white/10 dark:bg-white/[0.03]">
                      <motion.div
                        whileHover={{ scale: isBusy ? 1 : 1.02 }}
                        whileTap={{ scale: isBusy ? 1 : 0.97 }}
                      >
                        <Button
                          type="button"
                          disabled={isBusy}
                          aria-busy={accepting}
                          onClick={() => handleAccept(req)}
                          aria-label={`Accept ${req.service} request from ${req.customer}`}
                          className="h-14 w-full gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-base font-bold tracking-wide text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-500"
                        >
                          {accepting ? (
                            <motion.span
                              aria-hidden
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                              className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white"
                            />
                          ) : (
                            <FiCheck className="h-5 w-5" />
                          )}
                          ACCEPT
                        </Button>
                      </motion.div>
                      {req.assignedToMe ? (
                      <motion.div
                        whileHover={{ scale: isBusy ? 1 : 1.02 }}
                        whileTap={{ scale: isBusy ? 1 : 0.97 }}
                      >
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => setRejectTarget(req)}
                          aria-label={`Reject ${req.service} request from ${req.customer}`}
                          className="h-14 w-full gap-2 rounded-2xl border-2 border-rose-200 text-base font-bold tracking-wide text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                        >
                          <FiX className="h-5 w-5" />
                          REJECT
                        </Button>
                      </motion.div>
                      ) : (
                        <p className="rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-500 dark:bg-white/5 dark:text-neutral-400">
                          Open request — accept it to respond. Only assigned bookings can be
                          rejected.
                        </p>
                      )}
                      <Link
                        href={`/provider/requestdetails?id=${req.id}`}
                        className="mt-1 flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-medium text-indigo-600 outline-none hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                      >
                        View full details
                        <FiArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </Card>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {requests.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-300 px-6 py-16 text-center dark:border-white/15"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
            <FiInbox className="h-6 w-6" />
          </span>
          <p className="text-base font-semibold">No new requests</p>
          <p className="max-w-xs text-sm text-slate-500 dark:text-neutral-400">
            New service requests near you will appear here.
          </p>
        </motion.div>
      )}

      <RejectConfirmDialog
        open={rejectTarget !== null}
        customer={rejectTarget?.customer ?? ""}
        service={rejectTarget?.service ?? ""}
        loading={busy?.action === "reject"}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleRejectConfirm}
      />
    </motion.div>
    </ProviderLayout>
  );
}