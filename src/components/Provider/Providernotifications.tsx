// components/provider/ProviderNotifications.tsx
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiDollarSign,
  FiInbox,
  FiStar,
} from "react-icons/fi";
import { MdOutlineHomeRepairService } from "react-icons/md";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";

type NotificationType = "request" | "booking" | "payment" | "review";

interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  rating?: number;
}

interface TypeStyle {
  icon: IconType;
  tone: string;
}

const TYPE_STYLES: Record<NotificationType, TypeStyle> = {
  request: {
    icon: MdOutlineHomeRepairService,
    tone: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20",
  },
  booking: {
    icon: FiCheckCircle,
    tone: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  },
  payment: {
    icon: FiDollarSign,
    tone: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  },
  review: {
    icon: FiStar,
    tone: "bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20",
  },
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n-1",
    type: "request",
    title: "New Service Request",
    message: "Plumbing request 1.4 km away.",
    time: "2 min ago",
    read: false,
  },
  {
    id: "n-2",
    type: "booking",
    title: "Booking Accepted",
    message: "Your booking #BK1024 was confirmed.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "n-3",
    type: "payment",
    title: "Payment Received",
    message: "₹650 received for booking #BK1018.",
    time: "3 hours ago",
    read: false,
  },
  {
    id: "n-4",
    type: "review",
    title: "New Review",
    message: "Customer gave you",
    time: "Yesterday",
    read: true,
    rating: 5,
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function ProviderNotifications() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.read).length,
    [items],
  );

  const markRead = (id: string): void => {
    // TODO: sync read status with backend
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  const markAllRead = (): void => {
    // TODO: sync read status with backend
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  return (
    <ProviderLayout>
        <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 lg:gap-8"
    >
      <motion.header
        variants={itemVariants}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge className="rounded-full bg-indigo-600 px-2.5 text-white hover:bg-indigo-600">
                {unreadCount} new
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 sm:text-base dark:text-neutral-400">
            Requests, bookings, payments and reviews in one place.
          </p>
        </div>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Button
            variant="outline"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="h-11 gap-2 rounded-xl border-slate-200 px-4 dark:border-white/10"
          >
            <FiCheck className="h-4 w-4" />
            Mark all as read
          </Button>
        </motion.div>
      </motion.header>

      <motion.section variants={itemVariants} aria-label="Notification list">
        <Card className="gap-0 overflow-hidden rounded-3xl border-slate-200/70 bg-white/80 p-0 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
          <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const style = TYPE_STYLES[item.type];
                const Icon = style.icon;
                return (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <button
                      type="button"
                      onClick={() => markRead(item.id)}
                      aria-label={`${item.title}. ${item.message}${
                        item.rating ? ` ${item.rating} stars.` : ""
                      } ${item.read ? "Read" : "Unread"}`}
                      className={`group relative flex w-full items-start gap-4 p-5 text-left outline-none transition-colors focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:items-center sm:p-6 dark:focus-visible:bg-white/[0.04] ${
                        item.read
                          ? "hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                          : "bg-indigo-50/50 hover:bg-indigo-50 dark:bg-indigo-500/[0.06] dark:hover:bg-indigo-500/10"
                      }`}
                    >
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${style.tone}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>

                      <span className="min-w-0 flex-1 space-y-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-base font-semibold">
                            {item.title}
                          </span>
                          {!item.read && (
                            <motion.span
                              aria-hidden
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="h-2 w-2 shrink-0 rounded-full bg-indigo-600"
                            />
                          )}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500 dark:text-neutral-400">
                          {item.message}
                          {item.rating !== undefined && (
                            <span
                              className="inline-flex items-center gap-0.5"
                              aria-hidden
                            >
                              {Array.from({ length: 5 }).map((_, index) => (
                                <FiStar
                                  key={index}
                                  className={`h-4 w-4 ${
                                    index < (item.rating ?? 0)
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-300 dark:text-neutral-600"
                                  }`}
                                />
                              ))}
                            </span>
                          )}
                        </span>
                      </span>

                      <span className="shrink-0 pt-1 text-xs text-slate-400 sm:pt-0 dark:text-neutral-500">
                        {item.time}
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {items.length === 0 && (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
                <FiInbox className="h-6 w-6" />
              </span>
              <p className="text-base font-semibold">No notifications</p>
            </div>
          )}

          {items.length > 0 && unreadCount === 0 && (
            <motion.div
              role="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2 border-t border-slate-200/70 px-6 py-4 text-sm text-slate-500 dark:border-white/10 dark:text-neutral-400"
            >
              <FiBell className="h-4 w-4" />
              You are all caught up.
            </motion.div>
          )}
        </Card>
      </motion.section>
    </motion.div>
    </ProviderLayout>

  );
}