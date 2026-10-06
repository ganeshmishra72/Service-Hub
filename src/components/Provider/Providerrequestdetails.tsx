"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiFileText,
  FiImage,
  FiMapPin,
  FiStar,
  FiUser,
  FiVideo,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import { MdAutoAwesome } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  REQUESTS,
  RejectConfirmDialog,
  type ServiceRequest,
} from "./Providerrequests";
import ProviderLayout from "./Layout";

interface ProviderRequestDetailsProps {
  requestId: string;
}

type Decision = "pending" | "accepted" | "rejected";

interface DetailRowProps {
  label: string;
  children: ReactNode;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

const CARD_CLASS =
  "rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20";

function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
        {label}
      </dt>
      <dd className="text-sm font-medium text-slate-900 dark:text-neutral-100">
        {children}
      </dd>
    </div>
  );
}

export default function ProviderRequestDetails({
  requestId,
}: ProviderRequestDetailsProps) {
  const request: ServiceRequest | undefined = REQUESTS.find(
    (item) => item.id === requestId,
  );

  const [decision, setDecision] = useState<Decision>("pending");
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);

  if (!request) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-slate-300 px-6 py-20 text-center dark:border-white/15">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
          <FiAlertCircle className="h-6 w-6" />
        </span>
        <p className="text-lg font-semibold">Request not found</p>
        <p className="max-w-sm text-sm text-slate-500 dark:text-neutral-400">
          This request may have been accepted by another provider or expired.
        </p>
        <Button className="h-11 rounded-xl px-5">
          <Link href="/provider/jobs">Back to jobs</Link>
        </Button>
      </div>
    );
  }

  const Icon = request.icon;

  const handleAccept = (): void => {
    if (busy) return;
    setBusy("accept");
    // TODO: connect accept request to backend
    window.setTimeout(() => {
      setDecision("accepted");
      setBusy(null);
    }, 700);
  };

  const handleRejectConfirm = (reason: string): void => {
    if (busy) return;
    setBusy("reject");
    // TODO: connect reject request (with reason) to backend
    window.setTimeout(() => {
      setDecision("rejected");
      setBusy(null);
      setConfirmOpen(false);
      void reason;
    }, 700);
  };

  return (
    <ProviderLayout>
        <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 lg:gap-8"
    >
      <motion.div variants={itemVariants}>
        <Link
          href="/provider/jobs"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl pr-3 text-sm font-medium text-slate-600 outline-none transition-colors hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-neutral-300 dark:hover:text-indigo-300"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to jobs
        </Link>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Main column */}
        <div className="flex flex-col gap-6 lg:col-span-2 lg:gap-8">
          {/* Summary */}
          <motion.section variants={itemVariants}>
            <Card className={`${CARD_CLASS} gap-5 sm:p-8`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
                      Service
                    </p>
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      {request.service}
                    </h1>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
                    Price estimate
                  </p>
                  <p className="text-2xl font-semibold tracking-tight text-emerald-600 sm:text-3xl dark:text-emerald-400">
                    {request.estimatedPrice}
                  </p>
                </div>
              </div>

              <Separator className="bg-slate-200/70 dark:bg-white/10" />

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  Problem
                </p>
                <h2 className="text-xl font-semibold tracking-tight">
                  {request.problem}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-neutral-300">
                  {request.description}
                </p>
              </div>
            </Card>
          </motion.section>

          {/* Media */}
          <motion.section variants={itemVariants} aria-labelledby="media-heading">
            <Card className={`${CARD_CLASS} gap-4`}>
              <div className="flex items-center justify-between">
                <h2
                  id="media-heading"
                  className="text-lg font-semibold tracking-tight"
                >
                  Photos and video
                </h2>
                <Badge className="rounded-full bg-slate-100 text-slate-600 hover:bg-slate-100 dark:bg-white/10 dark:text-neutral-300">
                  {request.media.length} uploaded
                </Badge>
              </div>
              {request.media.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-neutral-400">
                  The customer did not upload any media.
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {request.media.map((item) => (
                    <motion.li
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-slate-400 ring-1 ring-slate-200 dark:bg-white/5 dark:text-neutral-500 dark:ring-white/10"
                    >
                      {item.src ? (
                        item.kind === "video" ? (
                          <video
                            src={item.src}
                            controls
                            className="h-full w-full object-cover"
                            aria-label={item.label}
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.src}
                            alt={item.label}
                            className="h-full w-full object-cover"
                          />
                        )
                      ) : item.kind === "video" ? (
                        <FiVideo className="h-8 w-8" aria-hidden />
                      ) : (
                        <FiImage className="h-8 w-8" aria-hidden />
                      )}
                      <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-slate-900/60 to-transparent px-3 pb-2 pt-6 text-xs font-medium text-white">
                        {item.label}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              )}
            </Card>
          </motion.section>

          {/* AI analysis */}
          {request.ai && (
            <motion.section variants={itemVariants} aria-labelledby="ai-heading">
              <Card className="gap-4 rounded-3xl border-violet-200/70 bg-gradient-to-br from-violet-50 to-indigo-50 p-6 shadow-xl shadow-violet-200/40 dark:border-violet-400/20 dark:from-violet-500/10 dark:to-indigo-500/10 dark:shadow-black/20">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-md shadow-violet-500/30">
                      <MdAutoAwesome className="h-5 w-5" />
                    </span>
                    <h2
                      id="ai-heading"
                      className="text-lg font-semibold tracking-tight"
                    >
                      AI analysis
                    </h2>
                  </div>
                  <Badge className="rounded-full bg-violet-600 px-3 text-white hover:bg-violet-600">
                    {request.ai.confidence}% confidence
                  </Badge>
                </div>

                <p className="text-base font-semibold">{request.ai.problem}</p>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-neutral-300">
                  {request.ai.summary}
                </p>

                <div
                  role="img"
                  aria-label={`${request.ai.confidence}% confidence`}
                  className="h-2 w-full overflow-hidden rounded-full bg-violet-200/60 dark:bg-white/10"
                >
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${request.ai.confidence}%` }}
                    transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
                    className="block h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-600"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    Likely parts needed
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {request.ai.likelyParts.map((part) => (
                      <li
                        key={part}
                        className="rounded-full bg-white px-3 py-1 text-sm text-slate-700 ring-1 ring-violet-200 dark:bg-white/10 dark:text-neutral-200 dark:ring-white/10"
                      >
                        {part}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  AI suggestions are a guide only. Confirm the issue on site.
                </p>
              </Card>
            </motion.section>
          )}
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-6 lg:gap-8">
          {/* Customer */}
          <motion.section variants={itemVariants} aria-labelledby="customer-heading">
            <Card className={`${CARD_CLASS} gap-4`}>
              <h2
                id="customer-heading"
                className="text-lg font-semibold tracking-tight"
              >
                Customer
              </h2>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-neutral-300">
                  <FiUser className="h-5 w-5" />
                </span>
                <div className="space-y-0.5">
                  <p className="font-semibold">{request.customer}</p>
                  <p className="flex items-center gap-1 text-sm text-slate-500 dark:text-neutral-400">
                    <FiStar className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {request.customerRating.toFixed(1)} rating
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-4">
                <DetailRow label="Bookings">{request.customerJobs}</DetailRow>
                <DetailRow label="Member since">{request.memberSince}</DetailRow>
              </dl>
            </Card>
          </motion.section>

          {/* Schedule and location */}
          <motion.section variants={itemVariants} aria-labelledby="when-heading">
            <Card className={`${CARD_CLASS} gap-4`}>
              <h2
                id="when-heading"
                className="text-lg font-semibold tracking-tight"
              >
                Date, time and location
              </h2>
              <dl className="space-y-4">
                <div className="flex items-start gap-3">
                  <FiCalendar className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <DetailRow label="Date">{request.date}</DetailRow>
                </div>
                <div className="flex items-start gap-3">
                  <FiClock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <DetailRow label="Time">{request.time}</DetailRow>
                </div>
                <div className="flex items-start gap-3">
                  <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <DetailRow label="Address">
                    {request.address}
                    <span className="mt-0.5 block text-xs font-normal text-slate-500 dark:text-neutral-400">
                      {request.distance} from you
                    </span>
                  </DetailRow>
                </div>
                <div className="flex items-start gap-3">
                  <FiDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <DetailRow label="Price estimate">{request.estimatedPrice}</DetailRow>
                </div>
              </dl>
            </Card>
          </motion.section>

          {/* Special instructions */}
          <motion.section variants={itemVariants} aria-labelledby="notes-heading">
            <Card className={`${CARD_CLASS} gap-3`}>
              <div className="flex items-center gap-2">
                <FiFileText className="h-4 w-4 text-amber-500" />
                <h2
                  id="notes-heading"
                  className="text-lg font-semibold tracking-tight"
                >
                  Special instructions
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
                {request.specialInstructions || "No special instructions."}
              </p>
            </Card>
          </motion.section>

          {/* Decision */}
          <motion.section
            variants={itemVariants}
            aria-label="Respond to request"
            className="lg:sticky lg:top-24"
          >
            <Card className={`${CARD_CLASS} gap-4`}>
              <AnimatePresence mode="wait" initial={false}>
                {decision === "pending" ? (
                  <motion.div
                    key="pending"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-3"
                  >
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
                            transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                            className="h-5 w-5 rounded-full border-2 border-white/40 border-t-white"
                          />
                        ) : (
                          <FiCheck className="h-5 w-5" />
                        )}
                        ACCEPT
                      </Button>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: busy ? 1 : 1.02 }}
                      whileTap={{ scale: busy ? 1 : 0.97 }}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy !== null}
                        onClick={() => setConfirmOpen(true)}
                        className="h-14 w-full gap-2 rounded-2xl border-2 border-rose-200 text-base font-bold tracking-wide text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                      >
                        <FiX className="h-5 w-5" />
                        REJECT
                      </Button>
                    </motion.div>
                    <p className="text-center text-xs text-slate-500 dark:text-neutral-400">
                      Accepting adds this job to your schedule.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={decision}
                    role="status"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-3 py-2 text-center"
                  >
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                        decision === "accepted"
                          ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      {decision === "accepted" ? (
                        <FiCheckCircle className="h-7 w-7" />
                      ) : (
                        <FiXCircle className="h-7 w-7" />
                      )}
                    </span>
                    <p className="text-lg font-semibold">
                      {decision === "accepted"
                        ? "Request accepted"
                        : "Request rejected"}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-neutral-400">
                      {decision === "accepted"
                        ? `${request.customer} has been notified that you are on the way.`
                        : "This request has been passed to another provider."}
                    </p>
                    <Button className="mt-1 h-11 w-full rounded-xl">
                      <Link href="/provider/jobs">Back to jobs</Link>
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.section>
        </div>
      </div>

      <RejectConfirmDialog
        open={confirmOpen}
        customer={request.customer}
        service={request.service}
        loading={busy === "reject"}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleRejectConfirm}
      />
    </motion.div>
    </ProviderLayout>
  );
}