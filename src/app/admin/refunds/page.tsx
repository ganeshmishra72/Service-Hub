// app/admin/refunds/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAdminPayments, useAdminRefunds, useRefundPayment } from "@/hooks/PaymentHooks";
import { FiRefreshCw } from "react-icons/fi";
import toast from "react-hot-toast";

export default function AdminRefundsPage() {
  const { data: payments = [], isLoading, refetch } = useAdminPayments();
  const { data: refunds = [], refetch: refetchRefunds } = useAdminRefunds();
  const refundMutation = useRefundPayment();

  const [refundModal, setRefundModal] = useState<{ id: string; maxAmount: number } | null>(null);
  const [refundAmountInput, setRefundAmountInput] = useState<string>("");
  const [reason, setReason] = useState("");

  const openModal = (id: string, totalAmount: number, alreadyRefunded = 0) => {
    const remaining = Math.max(0, totalAmount - alreadyRefunded);
    setRefundModal({ id, maxAmount: remaining });
    setRefundAmountInput(remaining.toFixed(2));
  };

  const handleRefund = async () => {
    if (!refundModal) return;
    const parsedAmount = parseFloat(refundAmountInput);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > refundModal.maxAmount) {
      toast.error(`Enter a valid amount between ₹1 and ₹${refundModal.maxAmount}`);
      return;
    }
    try {
      await refundMutation.mutateAsync({
        id: refundModal.id,
        data: {
          amount: parsedAmount,
          reason: reason || "Customer requested refund through Admin mediation",
        },
      });
      toast.success("Refund processed successfully!");
      setRefundModal(null);
      setReason("");
      refetch();
      refetchRefunds();
    } catch {
      toast.error("Failed to process refund. Ensure payment is settled.");
    }
  };

  const eligiblePayments = payments.filter(
    (p) => p.status === "SUCCESS" || p.status === "PARTIALLY_REFUNDED" || p.status === "REFUNDED"
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
              Dispute & Reversals
            </Badge>
            <span className="text-xs text-slate-500">Payment Gateway Reconciliation</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Customer Refunds & Payment Reversals
          </h1>
          <p className="text-xs text-slate-500">
            Review settled transactions and issue full or partial refunds with automatic 15% commission adjustment.
          </p>
        </div>

        <Card className="p-5 border border-slate-200/80 bg-white">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Refund Management Queue</h3>
          {isLoading && <p className="text-xs text-slate-400">Loading payments...</p>}
          {!isLoading && eligiblePayments.length === 0 && (
            <p className="text-xs text-slate-400 py-4 text-center">No settled payments available for refund.</p>
          )}
          {!isLoading && eligiblePayments.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold">
                    <th className="py-2.5 px-3">Payment ID</th>
                    <th className="py-2.5 px-3">Booking ID</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Paid Amount</th>
                    <th className="py-2.5 px-3">Refunded</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {eligiblePayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-semibold">{p.id.slice(0, 8)}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">{p.bookingId.slice(0, 8)}</td>
                      <td className="py-2.5 px-3">{p.paymentMethod}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">₹{p.amount}</td>
                      <td className="py-2.5 px-3 text-rose-600 font-medium">
                        ₹{Number(p.refundAmount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge
                          className={
                            p.status === "REFUNDED"
                              ? "bg-rose-50 text-rose-700"
                              : p.status === "PARTIALLY_REFUNDED"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3">
                        {p.status === "SUCCESS" || p.status === "PARTIALLY_REFUNDED" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openModal(p.id, Number(p.amount), Number(p.refundAmount || 0))}
                            className="h-8 rounded-lg text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50"
                          >
                            <FiRefreshCw className="mr-1.5 h-3 w-3" />
                            Issue Refund
                          </Button>
                        ) : (
                          <span className="text-[11px] text-slate-400">Fully Refunded</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Refund Audit History */}
        <Card className="p-5 border border-slate-200/80 bg-white">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Processed Refund History</h3>
          {refunds.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No refunds issued yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold">
                    <th className="py-2.5 px-3">Gateway Refund ID</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {refunds.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3 font-mono font-semibold">{r.gatewayRefundId || r.id.slice(0, 8)}</td>
                      <td className="py-2.5 px-3 font-semibold">{r.refundType}</td>
                      <td className="py-2.5 px-3 font-bold text-rose-600">₹{r.amount}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.reason || "—"}</td>
                      <td className="py-2.5 px-3">
                        <Badge className="bg-emerald-50 text-emerald-700">{r.status}</Badge>
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {refundModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <Card className="w-full max-w-md p-6 bg-white shadow-xl rounded-2xl">
              <h3 className="text-base font-bold text-slate-900">Confirm Payment Refund</h3>
              <p className="mt-1 text-xs text-slate-500">
                Maximum refundable balance for Payment #{refundModal.id.slice(0, 8)}: ₹{refundModal.maxAmount.toFixed(2)}.
              </p>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Refund Amount (INR) — supports full or partial refund
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max={refundModal.maxAmount}
                    value={refundAmountInput}
                    onChange={(e) => setRefundAmountInput(e.target.value)}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-rose-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for refund</label>
                  <input
                    type="text"
                    placeholder="e.g. Service cancellation or partial adjustment"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-rose-400"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setRefundModal(null)} className="h-9 rounded-xl text-xs">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={refundMutation.isPending}
                  onClick={handleRefund}
                  className="h-9 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
                >
                  {refundMutation.isPending ? "Processing..." : "Confirm Refund"}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
