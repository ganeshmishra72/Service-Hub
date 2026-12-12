// components/Admin/Customers/CustomerDetailDrawer.tsx
"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import {
  FiCheckCircle,
  FiEdit2,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSlash,
  FiStar,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CustomerProfileResponseData } from "@/types/customer";
import {
  useAdminBookings,
  useAdminCustomerAddresses,
  useAdminCustomerReports,
  useAdminCustomerReviews,
  useUpdateCustomerProfileAdmin,
  useUpdateCustomerStatus,
  useUpdateCustomerVerification,
} from "@/hooks/AdminHooks";
import { useAdminPayments } from "@/hooks/PaymentHooks";
import { extractAuthErrorMessage } from "@/lib/auth-errors";

interface CustomerDetailDrawerProps {
  customer: CustomerProfileResponseData | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CustomerDetailDrawer({
  customer,
  isOpen,
  onClose,
}: CustomerDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"bookings" | "payments" | "complaints" | "reviews">("bookings");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", phone: "", bio: "" });
  const [confirmSuspend, setConfirmSuspend] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");

  const bookingsQuery = useAdminBookings();
  const paymentsQuery = useAdminPayments();
  const addressesQuery = useAdminCustomerAddresses(isOpen && customer ? customer.id : null);
  const reviewsQuery = useAdminCustomerReviews(isOpen && customer ? customer.userId : null);
  const reportsQuery = useAdminCustomerReports(isOpen && customer ? customer.userId : null);

  const verifyMutation = useUpdateCustomerVerification();
  const statusMutation = useUpdateCustomerStatus();
  const updateProfileMutation = useUpdateCustomerProfileAdmin();

  const bookings = useMemo(
    () =>
      (bookingsQuery.data ?? []).filter(
        (b) => customer && b.customerId === customer.userId
      ),
    [bookingsQuery.data, customer]
  );

  const customerPayments = useMemo(
    () =>
      (paymentsQuery.data ?? []).filter(
        (p) => customer && p.customerId === customer.userId
      ),
    [paymentsQuery.data, customer]
  );

  const totalPaidAmount = useMemo(
    () =>
      customerPayments
        .filter((p) => p.status === "SUCCESS")
        .reduce((sum, p) => sum + (p.amount ?? 0), 0),
    [customerPayments]
  );

  const recordedBookingAmount = useMemo(
    () => bookings.reduce((sum, b) => sum + (b.finalPrice ?? b.estimatedPrice ?? 0), 0),
    [bookings]
  );

  const reviews = useMemo(() => reviewsQuery.data ?? [], [reviewsQuery.data]);
  const complaints = useMemo(() => reportsQuery.data ?? [], [reportsQuery.data]);
  const addresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data]);

  const avgRatingGiven = useMemo(() => {
    if (reviews.length === 0) return null;
    const total = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  if (!customer) return null;

  const isSuspended = customer.isActive === false;

  const startEdit = () => {
    setEditForm({
      firstName: customer.firstName ?? "",
      lastName: customer.lastName ?? "",
      phone: customer.phone ?? "",
      bio: customer.bio ?? "",
    });
    setEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfileMutation.mutateAsync({
        customerId: customer.id,
        payload: editForm,
      });
      toast.success("Customer profile updated");
      setEditing(false);
    } catch (err) {
      toast.error(extractAuthErrorMessage(err, "Failed to update customer profile"));
    }
  };

  const handleToggleStatus = async (targetActive: boolean) => {
    try {
      await statusMutation.mutateAsync({
        customerId: customer.id,
        active: targetActive,
        reason: !targetActive ? suspendReason.trim() || "Suspended by administrator" : undefined,
      });
      toast.success(targetActive ? "Account reactivated" : "Account suspended");
      setConfirmSuspend(false);
      setSuspendReason("");
    } catch (err) {
      toast.error(extractAuthErrorMessage(err, "Failed to update account status"));
    }
  };

  const handleVerifyCustomer = async (decision: "VERIFIED" | "REJECTED") => {
    try {
      await verifyMutation.mutateAsync({ customerId: customer.id, status: decision });
      toast.success(`Verification status set to ${decision}`);
    } catch (err) {
      toast.error(extractAuthErrorMessage(err, "Failed to update verification status"));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Customer details: ${customer.firstName} ${customer.lastName}`}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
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
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 font-bold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {customer.firstName?.charAt(0) || <FiUser className="h-5 w-5" />}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {customer.firstName} {customer.lastName}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      User {customer.userId.slice(0, 8)} • {customer.email || "Email not synced"}
                    </p>
                  </div>
                  <Badge className="bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-300">
                    {customer.verificationStatus}
                  </Badge>
                  {isSuspended && (
                    <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                      SUSPENDED
                    </Badge>
                  )}
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs sm:text-sm">
                {/* Stats Summary Bar */}
                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-center dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <span className="text-[10px] text-slate-400">Total Orders</span>
                    <p className="font-bold text-slate-900 dark:text-white text-base">
                      {bookingsQuery.isLoading ? "…" : bookings.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Paid / Recorded</span>
                    <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
                      ₹{(totalPaidAmount > 0 ? totalPaidAmount : recordedBookingAmount).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Avg Rating Given</span>
                    <p className="font-bold text-slate-900 dark:text-white text-base">
                      {reviewsQuery.isLoading ? "…" : avgRatingGiven ? `${avgRatingGiven} ★` : "—"}
                    </p>
                  </div>
                </div>

                {/* Account & Contact Details */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs">
                      Account & Contact Information
                    </h4>
                    <button
                      type="button"
                      onClick={startEdit}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <FiEdit2 className="h-3 w-3" /> Edit
                    </button>
                  </div>

                  {editing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-2.5 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={editForm.firstName}
                          onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                          placeholder="First name"
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                          required
                        />
                        <input
                          value={editForm.lastName}
                          onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                          placeholder="Last name"
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                        />
                      </div>
                      <input
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        placeholder="10-digit phone"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                      />
                      <textarea
                        value={editForm.bio}
                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        placeholder="Customer bio / notes"
                        rows={2}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          type="submit"
                          disabled={updateProfileMutation.isPending}
                          className="h-7 bg-indigo-600 text-white hover:bg-indigo-700 text-xs"
                        >
                          {updateProfileMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                        <Button size="sm" type="button" variant="outline" onClick={() => setEditing(false)} className="h-7 text-xs">
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-700 dark:text-neutral-300">
                        <span className="flex items-center gap-2">
                          <FiMail className="h-4 w-4 text-slate-400" />
                          <span>{customer.email || "Not provided"}</span>
                        </span>
                        <Badge className="text-[10px]">
                          {customer.emailVerified ? "Email Verified" : "Email Unverified"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                        <FiPhone className="h-4 w-4 text-slate-400" />
                        <span className="font-semibold">{customer.phone || "Not provided"}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-700 dark:text-neutral-300">
                        <FiMapPin className="h-4 w-4 flex-none text-slate-400 mt-0.5" />
                        <div className="space-y-1">
                          {addressesQuery.isLoading ? (
                            <span className="text-slate-400">Loading saved addresses...</span>
                          ) : addresses.length > 0 ? (
                            addresses.map((a) => (
                              <p key={a.id} className="text-slate-700 dark:text-neutral-300">
                                <span className="font-semibold">{a.addressType}:</span>{" "}
                                {[a.addressLine1, a.addressLine2, a.city, a.state, a.pincode]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>
                            ))
                          ) : (
                            <span className="text-slate-400">No saved addresses yet.</span>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-500">{customer.bio || "No bio provided."}</p>
                      <p className="text-[10px] text-slate-400">
                        Joined{" "}
                        {new Date(customer.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {customer.lastLoginAt
                          ? ` • Last login ${new Date(customer.lastLoginAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}`
                          : ""}
                      </p>
                      {isSuspended && customer.suspendedReason && (
                        <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                          Suspension reason: {customer.suspendedReason}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigation Tabs */}
                <div className="flex border-b border-slate-200 dark:border-white/10">
                  {[
                    { id: "bookings", label: `Bookings (${bookings.length})` },
                    { id: "payments", label: `Payments (${customerPayments.length})` },
                    { id: "complaints", label: `Complaints (${complaints.length})` },
                    { id: "reviews", label: `Reviews (${reviews.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`px-3 py-2 text-xs font-semibold transition border-b-2 ${
                        activeTab === tab.id
                          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                          : "border-transparent text-slate-500 hover:text-slate-800 dark:text-neutral-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Bookings */}
                {activeTab === "bookings" && (
                  <div className="space-y-2.5">
                    {bookingsQuery.isLoading && (
                      <p className="py-6 text-center text-xs text-slate-400">Loading bookings...</p>
                    )}
                    {!bookingsQuery.isLoading && bookings.length === 0 && (
                      <p className="py-6 text-center text-xs text-slate-400">No bookings for this customer yet.</p>
                    )}
                    {bookings.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]"
                      >
                        <div className="flex justify-between items-start font-semibold">
                          <div>
                            <span className="font-mono text-[10px] text-slate-400">#{b.id.slice(0, 8).toUpperCase()}</span>
                            <p className="text-slate-900 dark:text-white font-bold">Service {b.serviceId.slice(0, 8)}</p>
                          </div>
                          <Badge className="bg-indigo-50 text-indigo-700 text-[10px]">
                            {b.status.replaceAll("_", " ")}
                          </Badge>
                        </div>
                        <div className="mt-2 flex justify-between text-slate-500 text-[11px]">
                          <span>{new Date(b.scheduledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            ₹{(b.finalPrice ?? b.estimatedPrice ?? 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 2: Payments */}
                {activeTab === "payments" && (
                  <div className="space-y-2.5">
                    {paymentsQuery.isLoading ? (
                      <p className="py-6 text-center text-xs text-slate-400">Loading payments...</p>
                    ) : customerPayments.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">No payment transactions recorded yet.</p>
                    ) : (
                      customerPayments.map((p) => (
                        <div key={p.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-bold text-slate-900 dark:text-white">
                              ₹{(p.amount ?? 0).toLocaleString("en-IN")}
                            </span>
                            <Badge className="text-[10px]">{p.status}</Badge>
                          </div>
                          <p className="mt-1 text-[10px] text-slate-400">
                            Booking {p.bookingId?.slice(0, 8)} • {p.paymentMethod || "ONLINE"} •{" "}
                            {p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN") : ""}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 3: Complaints */}
                {activeTab === "complaints" && (
                  <div className="space-y-2.5">
                    {reportsQuery.isLoading ? (
                      <p className="py-6 text-center text-xs text-slate-400">Loading complaints...</p>
                    ) : complaints.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        <FiCheckCircle className="mx-auto h-8 w-8 text-emerald-500 mb-1" />
                        <p>No review reports or complaints filed by this customer.</p>
                      </div>
                    ) : (
                      complaints.map((r) => (
                        <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                          <p className="font-bold text-slate-900 dark:text-white">{r.reason}</p>
                          {r.description && <p className="mt-1 text-slate-500">{r.description}</p>}
                          <p className="mt-1 text-[10px] text-slate-400">
                            Review {r.reviewId.slice(0, 8)} • {r.status}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 4: Reviews Left */}
                {activeTab === "reviews" && (
                  <div className="space-y-2.5">
                    {reviewsQuery.isLoading ? (
                      <p className="py-6 text-center text-xs text-slate-400">Loading reviews...</p>
                    ) : reviews.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">No reviews written by this customer yet.</p>
                    ) : (
                      reviews.map((rev) => (
                        <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1 font-bold text-amber-600">
                              <FiStar className="h-3.5 w-3.5 fill-amber-500" /> {rev.rating}/5
                            </span>
                            <Badge className="text-[10px]">{rev.status}</Badge>
                          </div>
                          {rev.comment && <p className="mt-1 text-slate-600 dark:text-neutral-300">{rev.comment}</p>}
                          <p className="mt-1 text-[10px] text-slate-400">
                            Booking {rev.bookingId.slice(0, 8)} •{" "}
                            {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Admin Actions Bar */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-neutral-800/40">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400 text-xs mb-2">
                    Administrative Account Actions
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {customer.verificationStatus !== "VERIFIED" ? (
                      <Button
                        size="sm"
                        onClick={() => handleVerifyCustomer("VERIFIED")}
                        disabled={verifyMutation.isPending}
                        className="h-8 bg-emerald-600 text-white hover:bg-emerald-700 text-xs"
                      >
                        <FiCheckCircle className="mr-1.5 h-3.5 w-3.5" />
                        Verify Account
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerifyCustomer("REJECTED")}
                        disabled={verifyMutation.isPending}
                        className="h-8 text-xs text-amber-700 border-amber-300 hover:bg-amber-50"
                      >
                        Mark Unverified / Reject
                      </Button>
                    )}

                    {isSuspended ? (
                      <Button
                        size="sm"
                        onClick={() => handleToggleStatus(true)}
                        disabled={statusMutation.isPending}
                        className="h-8 bg-indigo-600 text-white hover:bg-indigo-700 text-xs"
                      >
                        Reactivate Account
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmSuspend((v) => !v)}
                        className="h-8 text-xs text-rose-700 border-rose-300 hover:bg-rose-50 dark:text-rose-300"
                      >
                        <FiSlash className="mr-1.5 h-3.5 w-3.5" />
                        Suspend Account
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={startEdit}
                      className="h-8 text-xs"
                    >
                      <FiEdit2 className="mr-1.5 h-3.5 w-3.5" />
                      Edit Profile
                    </Button>
                  </div>

                  {confirmSuspend && !isSuspended && (
                    <div className="mt-3 space-y-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-500/30 dark:bg-rose-950/20">
                      <p className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">
                        Confirm suspension: disables Keycloak & Auth Service sign-in immediately.
                      </p>
                      <input
                        value={suspendReason}
                        onChange={(e) => setSuspendReason(e.target.value)}
                        placeholder="Optional reason for suspension"
                        className="w-full rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/10 dark:bg-neutral-900"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleToggleStatus(false)}
                          disabled={statusMutation.isPending}
                          className="h-7 bg-rose-600 text-white hover:bg-rose-700 text-xs"
                        >
                          {statusMutation.isPending ? "Suspending..." : "Confirm Suspend"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setConfirmSuspend(false)} className="h-7 text-xs">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
