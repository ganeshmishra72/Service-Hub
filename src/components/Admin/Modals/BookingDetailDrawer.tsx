// components/Admin/Modals/BookingDetailDrawer.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiRefreshCw,
  FiShield,
  FiTool,
  FiUser,
  FiUserCheck,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import { AdminBooking, AdminBookingStatus } from "@/types/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface BookingDetailDrawerProps {
  booking: AdminBooking | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus?: (bookingId: string, newStatus: AdminBookingStatus) => void;
}

export default function BookingDetailDrawer({
  booking,
  isOpen,
  onClose,
  onUpdateStatus,
}: BookingDetailDrawerProps) {
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  if (!booking) return null;

  const handleStatusOverride = (status: AdminBookingStatus) => {
    // No admin status-override endpoint exists in the backend: never fake the change.
    if (!onUpdateStatus) {
      setActionFeedback("Status override is not supported by the backend yet.");
      setTimeout(() => setActionFeedback(null), 3000);
      return;
    }
    onUpdateStatus(booking.id, status);
    setActionFeedback(`Status updated to ${status}`);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const getStatusBadge = (status: AdminBookingStatus) => {
    switch (status) {
      case "SEARCHING":
        return "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300";
      case "ASSIGNED":
        return "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300";
      case "ON_THE_WAY":
        return "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300";
      case "ARRIVED":
        return "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300";
      case "IN_PROGRESS":
        return "bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300";
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300";
      case "CANCELLED":
        return "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Booking ${booking.id} Management Drawer`}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Drawer Container */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 350, damping: 32 }}
              className="flex w-screen max-w-xl flex-col bg-white shadow-2xl dark:bg-neutral-900"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                    #{booking.id}
                  </span>
                  <Badge className={getStatusBadge(booking.status)}>
                    {booking.status}
                  </Badge>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="h-9 w-9 rounded-xl"
                >
                  <FiX className="h-5 w-5" />
                </Button>
              </div>

              {/* Action feedback bar */}
              {actionFeedback && (
                <div className="bg-emerald-600 px-6 py-2 text-xs font-semibold text-white">
                  ✓ {actionFeedback}
                </div>
              )}

              {/* Scrollable Content */}
              <div className="flex-1 space-y-6 overflow-y-auto p-6 text-xs sm:text-sm">
                {/* Service & Schedule Box */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                        {booking.category}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                        {booking.serviceName}
                      </h3>
                    </div>
                    <span className="font-mono text-lg font-bold text-indigo-600 dark:text-indigo-400">
                      ₹{booking.totalAmount}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-neutral-300">
                    <div className="flex items-center gap-1.5">
                      <FiCalendar className="h-4 w-4 text-slate-400" />
                      <span>{booking.scheduledTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FiClock className="h-4 w-4 text-slate-400" />
                      <span>Created: {booking.createdAt}</span>
                    </div>
                  </div>

                  {booking.notes && (
                    <div className="mt-3 rounded-xl border border-slate-200/60 bg-white p-2.5 text-xs text-slate-600 dark:border-white/5 dark:bg-neutral-800 dark:text-neutral-300">
                      <strong>Customer Problem Notes:</strong> {booking.notes}
                    </div>
                  )}
                </div>

                {/* Customer Details */}
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Customer Information
                  </h4>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-300">
                          {booking.customerName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {booking.customerName}
                          </p>
                          <p className="text-xs text-slate-500">
                            ⭐ {booking.customerRating} Rating • Registered User
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => alert(`Dialing customer: ${booking.customerPhone}`)}
                        className="h-8 rounded-lg text-xs"
                      >
                        <FiPhone className="mr-1.5 h-3.5 w-3.5" />
                        {booking.customerPhone}
                      </Button>
                    </div>

                    <div className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-white/5 dark:text-neutral-300">
                      <FiMapPin className="h-4 w-4 flex-none text-slate-400 mt-0.5" />
                      <div>
                        <p className="font-semibold">{booking.location.address}</p>
                        <p className="text-slate-500">
                          {booking.location.area}, {booking.location.city} - {booking.location.pincode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assigned Provider Details */}
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Assigned Partner Specialist
                  </h4>
                  {booking.providerName ? (
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 font-bold dark:bg-emerald-500/15 dark:text-emerald-300">
                            {booking.providerName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {booking.providerName}
                            </p>
                            <p className="text-xs text-slate-500">
                              ⭐ {booking.providerRating} • {booking.providerSpecialty}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => alert(`Calling provider: ${booking.providerPhone}`)}
                          className="h-8 rounded-lg text-xs"
                        >
                          <FiPhone className="mr-1.5 h-3.5 w-3.5" />
                          {booking.providerPhone}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/50 p-4 text-center dark:border-amber-500/20 dark:bg-amber-950/20">
                      <p className="font-semibold text-amber-900 dark:text-amber-200">
                        No Provider Assigned Yet
                      </p>
                      <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                        System is dispatching broadcast to 12 technicians within 6 km.
                      </p>
                      <Button
                        size="sm"
                        onClick={() => alert("Opening Manual Dispatch modal")}
                        className="mt-3 h-8 rounded-lg bg-amber-600 text-xs font-semibold text-white"
                      >
                        Force Manual Assign Provider
                      </Button>
                    </div>
                  )}
                </div>

                {/* Financials & Payout Breakdown */}
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Financial Audit & Payout Breakdown
                  </h4>
                  <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-xs dark:border-white/10 dark:bg-neutral-800/40">
                    <div className="flex justify-between text-slate-600 dark:text-neutral-300">
                      <span>Base Labor Quote:</span>
                      <span>₹{booking.baseAmount}</span>
                    </div>
                    {booking.extraMaterialsAmount > 0 && (
                      <div className="flex justify-between text-slate-600 dark:text-neutral-300">
                        <span>Approved Extra Hardware / Parts:</span>
                        <span>₹{booking.extraMaterialsAmount}</span>
                      </div>
                    )}
                    {booking.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Promotional Coupon Discount:</span>
                        <span>-₹{booking.discountAmount}</span>
                      </div>
                    )}
                    <Separator className="my-1.5" />
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                      <span>Total Customer Paid:</span>
                      <span>₹{booking.totalAmount}</span>
                    </div>
                    <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
                      <span>Platform Commission (12%):</span>
                      <span>₹{booking.platformFee}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Net Provider Payout:</span>
                      <span>₹{booking.providerPayout}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                      <span>Payment Method: {booking.paymentMethod}</span>
                      <Badge className="bg-emerald-50 text-emerald-700 text-[10px]">
                        {booking.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Administrator Override Controls */}
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Admin Status Override & Actions
                  </h4>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusOverride("ASSIGNED")}
                      className="h-8 rounded-lg text-xs"
                    >
                      Set Assigned
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusOverride("ON_THE_WAY")}
                      className="h-8 rounded-lg text-xs"
                    >
                      Set En Route
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusOverride("IN_PROGRESS")}
                      className="h-8 rounded-lg text-xs"
                    >
                      Set In Progress
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStatusOverride("COMPLETED")}
                      className="h-8 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Force Complete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusOverride("CANCELLED")}
                      className="h-8 rounded-lg border-rose-300 text-xs text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-950/20"
                    >
                      Cancel Booking
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => alert(`Initiating full refund of ₹${booking.totalAmount} to customer`)}
                      className="h-8 rounded-lg text-xs"
                    >
                      Issue Refund
                    </Button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-950/50">
                <Button
                  onClick={onClose}
                  className="h-10 w-full rounded-xl bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  Close Drawer
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
