"use client";

import React from "react";
import Link from "next/link";
import { FiBell, FiCheck, FiCheckCircle, FiTrash2 } from "react-icons/fi";
import Layout from "@/components/User/Layout";
import { AuthGuard } from "@/components/Common/AuthGuard";
import {
  useMyNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
} from "@/hooks/NotificationHooks";
import toast from "react-hot-toast";

export default function NotificationsPage() {
  const notificationsQuery = useMyNotifications({ size: 50 });
  const markRead = useMarkNotificationAsRead();
  const markAllRead = useMarkAllNotificationsAsRead();
  const deleteNotif = useDeleteNotification();

  const items = notificationsQuery.data?.content ?? [];
  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <AuthGuard allowedRoles={["CUSTOMER", "PROVIDER", "ADMIN"]}>
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                Notifications
              </h1>
              <p className="text-sm text-neutral-500">
                Real-time booking, matching, payment, and refund alerts
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() =>
                  markAllRead.mutate(undefined, {
                    onSuccess: () => toast.success("All notifications marked as read"),
                  })
                }
                disabled={markAllRead.isPending}
                className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 shadow-sm hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <FiCheckCircle className="h-4 w-4 text-emerald-600" />
                Mark all read ({unreadCount})
              </button>
            )}
          </div>

          {notificationsQuery.isLoading && (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />
              ))}
            </div>
          )}

          {notificationsQuery.isError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
              Could not load notifications. Please try again.
              <button
                onClick={() => notificationsQuery.refetch()}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {!notificationsQuery.isLoading && !notificationsQuery.isError && items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-neutral-200 p-12 text-center dark:border-neutral-800">
              <FiBell className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
              <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                No notifications yet
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Updates about your service requests and invoices will appear here.
              </p>
              <Link
                href="/home"
                className="mt-4 inline-block rounded-xl bg-[#B8860B] px-4 py-2 text-xs font-semibold text-white"
              >
                Browse Services
              </Link>
            </div>
          )}

          <div className="space-y-3">
            {items.map((n) => (
              <div
                key={n.id}
                className={`flex items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                  n.isRead
                    ? "border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900/60"
                    : "border-[#E3C56A] bg-[#FBF3DE]/30 dark:border-[#B8860B]/40 dark:bg-[#B8860B]/10"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                      {n.type}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {new Date(n.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-neutral-900 dark:text-neutral-50">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">
                    {n.message}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {!n.isRead && (
                    <button
                      onClick={() => markRead.mutate(n.id)}
                      title="Mark as read"
                      className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                    >
                      <FiCheck className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={() =>
                      deleteNotif.mutate(n.id, {
                        onSuccess: () => toast.success("Notification removed"),
                      })
                    }
                    title="Delete notification"
                    className="rounded-lg p-2 text-neutral-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    </AuthGuard>
  );
}
