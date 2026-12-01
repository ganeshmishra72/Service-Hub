
"use client";

import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiBellOff,
  FiCheckCircle,
  FiInbox,
  FiMapPin,
  FiPower,
  FiRadio,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";
import { ErrorState, LoadingState } from "./Common/StateViews";
import {
  useProviderMatchingAvailability,
  useUpdateProviderMatchingAvailability,
} from "@/hooks/MatchingHooks";

interface ProviderAvailabilityProps {
  /** Controlled value. If omitted, the component manages its own state. */
  online?: boolean;
  /** Called with the next status after the toggle completes. */
  onChange?: (online: boolean) => void;
}

interface InfoItem {
  title: string;
  description: string;
  icon: IconType;
}

const ONLINE_INFO: InfoItem[] = [
  {
    title: "Requests are live",
    description: "New service requests are sent to you instantly.",
    icon: FiInbox,
  },
  {
    title: "Visible nearby",
    description: "Customers around you can see and book you.",
    icon: FiMapPin,
  },
  {
    title: "Location sharing on",
    description: "Your approximate location helps match nearby jobs.",
    icon: FiRadio,
  },
];

const OFFLINE_INFO: InfoItem[] = [
  {
    title: "Requests are paused",
    description: "You will not receive any new service requests.",
    icon: FiBellOff,
  },
  {
    title: "Hidden from search",
    description: "Customers will not see you while you are offline.",
    icon: FiMapPin,
  },
  {
    title: "Existing jobs continue",
    description: "Jobs you already accepted stay on your schedule.",
    icon: FiCheckCircle,
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function ProviderAvailability({
  online: onlineProp,
  onChange,
}: ProviderAvailabilityProps) {
  const [internalOnline, setInternalOnline] = useState<boolean>(true);

  const availabilityQuery = useProviderMatchingAvailability();
  const updateMutation = useUpdateProviderMatchingAvailability();
  const loading = updateMutation.isPending;

  // Controlled prop wins; otherwise use the server state; fall back to local default.
  const online = onlineProp ?? availabilityQuery.data?.isOnline ?? internalOnline;
  const info = online ? ONLINE_INFO : OFFLINE_INFO;

  const handleToggle = (): void => {
    if (loading) return;
    const next = !online;
    updateMutation.mutate(
      { online: next, available: next },
      {
        onSuccess: () => {
          setInternalOnline(next);
          onChange?.(next);
          toast.success(next ? "You are online" : "You are offline");
        },
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data as { message?: string } | undefined)?.message ||
              "Could not update availability"
            : "Could not update availability";
          toast.error(message);
        },
      }
    );
  };

  if (availabilityQuery.isLoading && onlineProp === undefined) {
    return (
      <ProviderLayout>
        <LoadingState title="Loading availability..." description="Checking your matching status." />
      </ProviderLayout>
    );
  }

  if (availabilityQuery.isError && onlineProp === undefined) {
    return (
      <ProviderLayout>
        <ErrorState
          title="Could not load availability"
          description="The location service is unreachable. Check that the backend is running and try again."
          errorCode="ERR_AVAILABILITY_UNAVAILABLE"
          onRetry={() => availabilityQuery.refetch()}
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
      className="flex flex-col gap-6 lg:gap-8"
    >
      <motion.header variants={itemVariants} className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Availability
        </h1>
        <p className="text-sm text-slate-500 sm:text-base dark:text-neutral-400">
          Control when you receive new service requests.
        </p>
      </motion.header>

      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
        {/* Status card */}
        <motion.section
          variants={itemVariants}
          aria-label="Availability status"
          className="lg:col-span-3"
        >
          <Card className="relative h-full overflow-hidden rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl sm:p-10 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
            <motion.div
              aria-hidden
              animate={{
                backgroundColor: online
                  ? "rgba(16,185,129,0.18)"
                  : "rgba(244,63,94,0.16)",
              }}
              transition={{ duration: 0.5 }}
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full blur-3xl"
            />

            <div className="relative flex flex-col items-center gap-8 text-center">
              {/* Status orb */}
              <div className="relative flex h-40 w-40 items-center justify-center sm:h-48 sm:w-48">
                {online && (
                  <>
                    <motion.span
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-emerald-500/20"
                      animate={{ scale: [1, 1.25], opacity: [0.6, 0] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
                    />
                    <motion.span
                      aria-hidden
                      className="absolute inset-4 rounded-full bg-emerald-500/20"
                      animate={{ scale: [1, 1.2], opacity: [0.6, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2,
                        ease: "easeOut",
                        delay: 0.6,
                      }}
                    />
                  </>
                )}
                <motion.span
                  animate={{
                    backgroundColor: online ? "#10b981" : "#f43f5e",
                  }}
                  transition={{ duration: 0.4 }}
                  className="relative flex h-28 w-28 items-center justify-center rounded-full text-white shadow-2xl sm:h-32 sm:w-32"
                  style={{
                    boxShadow: online
                      ? "0 20px 50px -10px rgba(16,185,129,0.55)"
                      : "0 20px 50px -10px rgba(244,63,94,0.5)",
                  }}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={online ? "on" : "off"}
                      initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.6, rotate: 30 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FiPower className="h-12 w-12 sm:h-14 sm:w-14" />
                    </motion.span>
                  </AnimatePresence>
                </motion.span>
              </div>

              {/* Status text */}
              <div role="status" aria-live="polite" className="space-y-3">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={online ? "online" : "offline"}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <Badge
                      className={`gap-2 rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide ${
                        online
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          online ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                      />
                      {online ? "ONLINE" : "OFFLINE"}
                    </Badge>
                    <p className="max-w-sm text-base text-slate-600 sm:text-lg dark:text-neutral-300">
                      {online
                        ? "You are available for new service requests."
                        : "You won't receive new service requests."}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Action */}
              <motion.div
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
                className="w-full max-w-xs"
              >
                <Button
                  type="button"
                  onClick={handleToggle}
                  disabled={loading}
                  aria-busy={loading}
                  className={`h-12 w-full gap-2 rounded-xl text-base font-semibold text-white shadow-lg transition-all ${
                    online
                      ? "bg-gradient-to-r from-rose-500 to-pink-600 shadow-rose-500/30 hover:from-rose-400 hover:to-pink-500"
                      : "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-500"
                  }`}
                >
                  {loading ? (
                    <motion.span
                      aria-hidden
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                      className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                    />
                  ) : (
                    <FiPower className="h-4 w-4" />
                  )}
                  {loading
                    ? "Updating..."
                    : online
                      ? "Go Offline"
                      : "Go Online"}
                </Button>
              </motion.div>
            </div>
          </Card>
        </motion.section>

        {/* What this means */}
        <motion.aside
          variants={itemVariants}
          aria-label="What your status means"
          className="lg:col-span-2"
        >
          <Card className="h-full gap-5 rounded-3xl border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
            <h2 className="text-lg font-semibold tracking-tight">
              {online ? "While you are online" : "While you are offline"}
            </h2>
            <AnimatePresence mode="wait" initial={false}>
              <motion.ul
                key={online ? "on-list" : "off-list"}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col gap-4"
              >
                {info.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${
                          online
                            ? "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20"
                            : "bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20"
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="text-sm text-slate-500 dark:text-neutral-400">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </motion.ul>
            </AnimatePresence>
          </Card>
        </motion.aside>
      </div>
    </motion.div>
    </ProviderLayout>
  );
}