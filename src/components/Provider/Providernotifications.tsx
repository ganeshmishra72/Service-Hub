// components/provider/ProviderNotifications.tsx
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  FiBell,
  FiCalendar,
  FiCheck,
  FiDollarSign,
  FiInbox,
  FiInfo,
  FiMessageSquare,
  FiShield,
  FiTrash2,
} from "react-icons/fi";
import { MdOutlineHomeRepairService } from "react-icons/md";
import type { IconType } from "react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "./Layout";

type NotificationType =
  | "request"
  | "booking"
  | "payment"
  | "message"
  | "verification"
  | "system";

type NotificationFilter = "All" | "Unread";

interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface TypeStyle {
  label: string;
  icon: IconType;
  tone: string;
}

const TYPE_STYLES: Record<NotificationType, TypeStyle> = {
  request: {
    label: "Job request",
    icon: MdOutlineHomeRepairService,
    tone: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20",
  },
  booking: {
    label: "Booking",
    icon: FiCalendar,
    tone: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  },
  payment: {
    label: "Payment",
    icon: FiDollarSign,
    tone: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  },
  message: {
    label: "Message",
    icon: FiMessageSquare,
    tone: "bg-sky-50 text-sky-600 ring-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20",
  },
  verification: {
    label: "Verification",
    icon: FiShield,
    tone: "bg-violet-50 text-violet-600 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20",
  },
  system: {
    label: "System",
    icon: FiInfo,
    tone: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-white/10 dark:text-neutral-300 dark:ring-white/10",
  },
};

const FILTERS: NotificationFilter[] = ["All", "Unread"];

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
    time: "25 min ago",
    read: false,
  },
  {
    id: "n-3",
    type: "message",
    title: "Message from Amit",
    message: "Can you bring a spare washer for the tap?",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "n-4",
    type: "payment",
    title: "Payment Received",
    message: "₹650 received for booking #BK1018.",
    time: "3 hours ago",
    read: false,
  },
  {
    id: "n-5",
    type: "booking",
    title: "Booking Rescheduled",
    message: "Booking #BK1021 was moved to 5:30 PM tomorrow.",
    time: "5 hours ago",
    read: true,
  },
  {
    id: "n-6",
    type: "verification",
    title: "Verification Approved",
    message: "Your ID verification is complete. You are now a verified provider.",
    time: "Yesterday",
    read: true,
  },
  {
    id: "n-7",
    type: "system",
    title: "Scheduled Maintenance",
    message: "The app will be briefly unavailable tonight at 2:00 AM.",
    time: "Yesterday",
    read: true,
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
  const [filter, setFilter] = useState<NotificationFilter>("All");
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.read).length,
    [items],
  );

  const visibleItems = useMemo(
    () => (filter === "Unread" ? items.filter((item) => !item.read) : items),
    [items, filter],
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

  const clearAll = (): void => {
    // TODO: clear notifications on backend
    setItems([]);
    setConfirmClear(false);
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
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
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
            Requests, bookings, payments, messages and account updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="h-11 gap-2 rounded-xl border-slate-200 px-4 dark:border-white/10"
          >
            <FiCheck className="h-4 w-4" />
            Mark all as read
          </Button>

          <AnimatePresence mode="wait" initial={false}>
            {confirmClear ? (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-1 pl-4 dark:border-rose-400/30 dark:bg-rose-500/10"
              >
                <span className="text-sm font-medium text-rose-700 dark:text-rose-300">
                  Clear all?
                </span>
                <Button
                  type="button"
                  onClick={clearAll}
                  className="h-9 rounded-lg bg-rose-600 px-4 text-white hover:bg-rose-500"
                >
                  Yes, clear
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setConfirmClear(false)}
                  className="h-9 rounded-lg px-3"
                >
                  Cancel
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="clear"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
              >
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setConfirmClear(true)}
                  disabled={items.length === 0}
                  className="h-11 gap-2 rounded-xl border-slate-200 px-4 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-white/10 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  <FiTrash2 className="h-4 w-4" />
                  Clear all
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Filter */}
      <motion.div
        variants={itemVariants}
        role="tablist"
        aria-label="Filter notifications"
        className="flex w-fit gap-1 rounded-2xl border border-slate-200/70 bg-white/80 p-1.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70"
      >
        {FILTERS.map((item) => {
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(item)}
              className={`relative flex min-h-10 items-center gap-2 rounded-xl px-5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? "text-indigo-700 dark:text-indigo-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="notif-filter-active"
                  className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70 dark:bg-indigo-500/10 dark:ring-indigo-400/20"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{item}</span>
              <span className="relative rounded-full bg-slate-100 px-1.5 text-[11px] text-slate-500 dark:bg-white/10 dark:text-neutral-400">
                {item === "All" ? items.length : unreadCount}
              </span>
            </button>
          );
        })}
      </motion.div>

      <motion.section variants={itemVariants} aria-label="Notification list">
        <Card className="gap-0 overflow-hidden rounded-3xl border-slate-200/70 bg-white/80 p-0 shadow-xl shadow-slate-200/50 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-black/20">
          <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
            <AnimatePresence initial={false}>
              {visibleItems.map((item) => {
                const style = TYPE_STYLES[item.type];
                const Icon = style.icon;
                return (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
                    className={`flex items-start gap-4 p-5 transition-colors sm:items-center sm:p-6 ${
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

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="truncate text-base font-semibold">
                          {item.title}
                        </p>
                        {!item.read && (
                          <>
                            <motion.span
                              aria-hidden
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="h-2 w-2 shrink-0 rounded-full bg-indigo-600"
                            />
                            <span className="sr-only">Unread</span>
                          </>
                        )}
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-white/10 dark:text-neutral-400">
                          {style.label}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-neutral-300">
                        {item.message}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-neutral-500">
                        {item.time}
                      </p>
                    </div>

                    {!item.read && (
                      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => markRead(item.id)}
                          aria-label={`Mark ${item.title} as read`}
                          className="h-10 shrink-0 gap-1.5 rounded-xl px-3 text-sm font-medium text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
                        >
                          <FiCheck className="h-4 w-4" />
                          <span className="hidden sm:inline">Mark as read</span>
                        </Button>
                      </motion.div>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {visibleItems.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3 px-6 py-16 text-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400">
                {items.length === 0 ? (
                  <FiInbox className="h-6 w-6" />
                ) : (
                  <FiBell className="h-6 w-6" />
                )}
              </span>
              <p className="text-base font-semibold">
                {items.length === 0
                  ? "No notifications"
                  : "You are all caught up"}
              </p>
              <p className="max-w-xs text-sm text-slate-500 dark:text-neutral-400">
                {items.length === 0
                  ? "New updates will show up here."
                  : "There are no unread notifications."}
              </p>
            </motion.div>
          )}
        </Card>
      </motion.section>
    </motion.div>
    </ProviderLayout>
  );
}