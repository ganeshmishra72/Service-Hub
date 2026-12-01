// app/admin/revenue/page.tsx
"use client";

import React, { useMemo } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useAdminPayments, useAdminInvoices, useAdminCommissions } from "@/hooks/PaymentHooks";
import { downloadInvoicePdf } from "@/service/PaymentService";
import { FiDollarSign, FiTrendingUp, FiCheckCircle, FiDownload, FiPercent } from "react-icons/fi";
import toast from "react-hot-toast";

export default function AdminRevenuePage() {
  const { data: payments = [], isLoading } = useAdminPayments();
  const { data: invoices = [] } = useAdminInvoices();
  const { data: commissions = [] } = useAdminCommissions();

  const { totalGmv, completedCount, totalRefunds, totalCommission, totalProviderNet } = useMemo(() => {
    let gmv = 0;
    let completed = 0;
    let refunds = 0;
    for (const p of payments) {
      if (p.status === "SUCCESS" || p.status === "PARTIALLY_REFUNDED") {
        gmv += Number(p.amount || 0);
        completed += 1;
        if (p.refundAmount) refunds += Number(p.refundAmount);
      } else if (p.status === "REFUNDED") {
        refunds += Number(p.refundAmount || p.amount || 0);
      }
    }
    const commSum = commissions.reduce((acc, c) => acc + Number(c.commissionAmount || 0), 0);
    const netSum = commissions.reduce((acc, c) => acc + Number(c.providerNetAmount || 0), 0);
    return {
      totalGmv: gmv,
      completedCount: completed,
      totalRefunds: refunds,
      totalCommission: commSum,
      totalProviderNet: netSum,
    };
  }, [payments, commissions]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                Financial Audit
              </Badge>
              <span className="text-xs text-slate-500">15% Platform Commission & PDF Invoice Ledger</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Revenue, Commissions & Invoices
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Aggregated marketplace GMV, 15% ServiceHub commission split, provider net earnings, and downloadable PDF invoices.
            </p>
          </div>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5 border border-slate-200/80 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Gross Merchandise Value</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">₹{totalGmv.toLocaleString("en-IN")}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <FiTrendingUp className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">{completedCount} verified settlements</p>
          </Card>

          <Card className="p-5 border border-slate-200/80 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Platform Commission (15%)</p>
                <h3 className="mt-2 text-2xl font-bold text-indigo-700">₹{totalCommission.toLocaleString("en-IN")}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <FiPercent className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">15% ServiceHub marketplace fee</p>
          </Card>

          <Card className="p-5 border border-slate-200/80 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Provider Net Earnings (85%)</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">₹{totalProviderNet.toLocaleString("en-IN")}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <FiCheckCircle className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">Net credited to providers</p>
          </Card>

          <Card className="p-5 border border-slate-200/80 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Refunds Issued</p>
                <h3 className="mt-2 text-2xl font-bold text-rose-600">₹{totalRefunds.toLocaleString("en-IN")}</h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <FiDollarSign className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">Total reversed settlements</p>
          </Card>
        </div>

        {/* Invoices Management Table */}
        <Card className="p-5 border border-slate-200/80 bg-white">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Generated PDF Invoices ({invoices.length})</h3>
          {invoices.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No invoices generated yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold">
                    <th className="py-2.5 px-3">Invoice #</th>
                    <th className="py-2.5 px-3">Booking ID</th>
                    <th className="py-2.5 px-3">Final Amount</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">{inv.bookingId.slice(0, 8)}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">₹{inv.finalAmount}</td>
                      <td className="py-2.5 px-3">{inv.paymentMethod}</td>
                      <td className="py-2.5 px-3">
                        <Badge className="bg-emerald-50 text-emerald-700">{inv.paymentStatus}</Badge>
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={async () => {
                            try {
                              await downloadInvoicePdf(inv.id, `${inv.invoiceNumber}.pdf`);
                              toast.success(`Downloaded ${inv.invoiceNumber}.pdf`);
                            } catch {
                              toast.error("Failed to download PDF invoice");
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <FiDownload className="h-3 w-3" />
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Commission Split Ledger */}
        <Card className="p-5 border border-slate-200/80 bg-white">
          <h3 className="text-sm font-bold text-slate-900 mb-4">15% Platform Commission Ledger</h3>
          {commissions.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No commission records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold">
                    <th className="py-2.5 px-3">Booking ID</th>
                    <th className="py-2.5 px-3">Gross Amount</th>
                    <th className="py-2.5 px-3">Commission (15%)</th>
                    <th className="py-2.5 px-3">Provider Net (85%)</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {commissions.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-500">{c.bookingId.slice(0, 8)}</td>
                      <td className="py-2.5 px-3 font-semibold">₹{c.grossAmount}</td>
                      <td className="py-2.5 px-3 font-bold text-indigo-700">₹{c.commissionAmount}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">₹{c.providerNetAmount}</td>
                      <td className="py-2.5 px-3">
                        <Badge className={c.status === "REVERSED" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}>
                          {c.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Transactions Table */}
        <Card className="p-5 border border-slate-200/80 bg-white">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Payment Ledger & Receipts</h3>
          {isLoading && <p className="text-xs text-slate-400">Loading payment ledger...</p>}
          {!isLoading && payments.length === 0 && (
            <p className="text-xs text-slate-400 py-4 text-center">No transactions recorded yet in the payment database.</p>
          )}
          {!isLoading && payments.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold">
                    <th className="py-2.5 px-3">Transaction ID</th>
                    <th className="py-2.5 px-3">Booking ID</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-semibold">{p.transactionId || p.id.slice(0, 8)}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">{p.bookingId.slice(0, 8)}</td>
                      <td className="py-2.5 px-3">{p.paymentMethod}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-600">₹{p.amount}</td>
                      <td className="py-2.5 px-3">
                        <Badge className={p.status === "SUCCESS" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
