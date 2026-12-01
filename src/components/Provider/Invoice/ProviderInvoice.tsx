// components/Provider/Invoice/ProviderInvoice.tsx
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheck,
  FiCopy,
  FiDownload,
  FiEdit2,
  FiEye,
  FiFileText,
  FiMail,
  FiMessageSquare,
  FiPlus,
  FiPrinter,
  FiSend,
  FiShare2,
  FiTrash2,
  FiUser,
  FiX,
  FiCheckCircle,
  FiDollarSign,
  FiClock,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "../Layout";
import toast from "react-hot-toast";

export interface InvoiceMaterialItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  invoiceId: string;
  date: string;
  dueDate: string;
  status: "Paid" | "Pending" | "Overdue";
  // Provider info
  providerName: string;
  providerBusinessName: string;
  providerPhone: string;
  providerEmail: string;
  providerAddress: string;
  providerGstin: string;
  // Customer info
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  // Service
  serviceName: string;
  serviceDescription: string;
  // Charges
  laborCharge: number;
  laborHours: number;
  materials: InvoiceMaterialItem[];
  additionalCharges: {
    id: string;
    description: string;
    amount: number;
  }[];
  taxRatePercent: number; // e.g. 18
  discountAmount: number;
  notes: string;
  paymentMethod: string;
  upiId: string;
}

const DEFAULT_INVOICE: InvoiceData = {
  invoiceId: "INV-2026-8942",
  date: "2026-10-07",
  dueDate: "2026-10-14",
  status: "Paid",
  providerName: "Rahul Sharma",
  providerBusinessName: "Sharma Pro Plumbing & Electricals",
  providerPhone: "+91 98765 43210",
  providerEmail: "rahul.pro@servicehub.in",
  providerAddress: "Shop 14, Sector 18, Commercial Belt, Noida, UP 201301",
  providerGstin: "07AAACR1234F1Z8",
  customerName: "Aarav Patel",
  customerPhone: "+91 98123 45678",
  customerEmail: "aarav.patel@gmail.com",
  customerAddress: "Flat 402, Lotus Greens, Sector 78, Noida, UP 201307",
  serviceName: "Split AC Deep Cleaning & Copper Pipe Repair",
  serviceDescription:
    "Complete outdoor and indoor coil foam wash, gas leak detection, brazing copper pipe joint, and 450g R-32 refrigerant top-up.",
  laborCharge: 1200,
  laborHours: 2.5,
  materials: [
    { id: "m-1", name: "R-32 Refrigerant Gas (450g)", quantity: 1, unitPrice: 750 },
    { id: "m-2", name: "High-grade Brass Flare Nut & Washer", quantity: 2, unitPrice: 120 },
    { id: "m-3", name: "Anti-vibration Rubber Bushings (Set of 4)", quantity: 1, unitPrice: 280 },
  ],
  additionalCharges: [
    { id: "a-1", description: "Urgent Same-Day Callout Fee", amount: 200 },
    { id: "a-2", description: "Old Filter & Residue Disposal", amount: 100 },
  ],
  taxRatePercent: 18,
  discountAmount: 150,
  notes: "30-day workmanship warranty included. Thank you for choosing ServiceHub Verified Pro!",
  paymentMethod: "UPI / Net Banking",
  upiId: "servicehub.rahul@okhdfcbank",
};

export default function ProviderInvoice() {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [activeTab, setActiveTab] = useState<"builder" | "preview">("preview");
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendMethod, setSendMethod] = useState<"email" | "whatsapp" | "sms">("whatsapp");
  const [recipientContact, setRecipientContact] = useState(DEFAULT_INVOICE.customerPhone);

  // Math Calculations
  const materialsSubtotal = useMemo(() => {
    return invoice.materials.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }, [invoice.materials]);

  const additionalSubtotal = useMemo(() => {
    return invoice.additionalCharges.reduce((sum, item) => sum + item.amount, 0);
  }, [invoice.additionalCharges]);

  const taxableAmount = useMemo(() => {
    const raw = invoice.laborCharge + materialsSubtotal + additionalSubtotal - invoice.discountAmount;
    return Math.max(0, raw);
  }, [invoice.laborCharge, materialsSubtotal, additionalSubtotal, invoice.discountAmount]);

  const taxAmount = useMemo(() => {
    return Math.round((taxableAmount * invoice.taxRatePercent) / 100);
  }, [taxableAmount, invoice.taxRatePercent]);

  const grandTotal = useMemo(() => {
    return taxableAmount + taxAmount;
  }, [taxableAmount, taxAmount]);

  // Handlers for adding/removing items
  const handleAddMaterial = () => {
    const newItem: InvoiceMaterialItem = {
      id: `m-${Date.now()}`,
      name: "New Material / Part",
      quantity: 1,
      unitPrice: 100,
    };
    setInvoice((prev) => ({ ...prev, materials: [...prev.materials, newItem] }));
    toast.success("New material row added");
  };

  const handleRemoveMaterial = (id: string) => {
    setInvoice((prev) => ({
      ...prev,
      materials: prev.materials.filter((m) => m.id !== id),
    }));
  };

  const handleUpdateMaterial = (
    id: string,
    field: keyof InvoiceMaterialItem,
    value: string | number
  ) => {
    setInvoice((prev) => ({
      ...prev,
      materials: prev.materials.map((m) =>
        m.id === id ? { ...m, [field]: value } : m
      ),
    }));
  };

  const handleAddAdditionalCharge = () => {
    const newCharge = {
      id: `a-${Date.now()}`,
      description: "Additional Service Fee",
      amount: 150,
    };
    setInvoice((prev) => ({
      ...prev,
      additionalCharges: [...prev.additionalCharges, newCharge],
    }));
  };

  const handleRemoveAdditionalCharge = (id: string) => {
    setInvoice((prev) => ({
      ...prev,
      additionalCharges: prev.additionalCharges.filter((a) => a.id !== id),
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // No PDF/invoice backend exists: this is a local draft, not a download.
    toast.error("Invoice download unavailable: no invoice backend exists. Use Print for a paper copy.");
  };

  const handleSendInvoice = () => {
    setShowSendModal(false);
    toast.error("Invoice sending unavailable: no messaging backend exists.");
  };

  const copyInvoiceLink = () => {
    // The public viewer URL is not a real backend route: do not fabricate links.
    toast.error("Public invoice links unavailable: no invoice backend exists.");
  };

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          <p className="font-bold">Local invoice draft — not saved or sent</p>
          <p className="mt-1">
            No invoice backend exists: this draft lives only in the browser, and download, send,
            and public-link actions are disabled. Printing this page still works.
          </p>
        </div>
        {/* Top Header & Mode Switcher */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Invoice Manager
              </h1>
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {invoice.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
              Create, customize, preview, print, and send itemized invoices directly to customers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-white/90 p-1 shadow-sm dark:border-white/10 dark:bg-neutral-900">
              <button
                onClick={() => setActiveTab("builder")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "builder"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                <FiEdit2 className="h-3.5 w-3.5" />
                Edit Invoice
              </button>
              <button
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "preview"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                <FiEye className="h-3.5 w-3.5" />
                Preview Invoice
              </button>
            </div>

            <Button
              onClick={handlePrint}
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900"
            >
              <FiPrinter className="h-4 w-4" />
              <span className="hidden sm:inline">Print</span>
            </Button>

            <Button
              onClick={handleDownload}
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900"
            >
              <FiDownload className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </Button>

            <Button
              onClick={() => setShowSendModal(true)}
              size="sm"
              className="gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700"
            >
              <FiSend className="h-4 w-4" />
              Send Invoice
            </Button>
          </div>
        </div>

        {/* Tab 1: Builder / Generator UI */}
        {activeTab === "builder" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 lg:grid-cols-3"
          >
            {/* Left 2 cols: Main details */}
            <div className="space-y-6 lg:col-span-2">
              {/* General Metadata */}
              <Card className="gap-4 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <h3 className="text-base font-semibold">Invoice Details</h3>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-slate-500">Status:</label>
                    <select
                      value={invoice.status}
                      onChange={(e) =>
                        setInvoice({ ...invoice, status: e.target.value as any })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-medium text-slate-500">Invoice ID</label>
                    <input
                      type="text"
                      value={invoice.invoiceId}
                      onChange={(e) =>
                        setInvoice({ ...invoice, invoiceId: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">Invoice Date</label>
                    <input
                      type="date"
                      value={invoice.date}
                      onChange={(e) =>
                        setInvoice({ ...invoice, date: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">Due Date</label>
                    <input
                      type="date"
                      value={invoice.dueDate}
                      onChange={(e) =>
                        setInvoice({ ...invoice, dueDate: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-slate-500">Service Title</label>
                    <input
                      type="text"
                      value={invoice.serviceName}
                      onChange={(e) =>
                        setInvoice({ ...invoice, serviceName: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">Service Description</label>
                    <input
                      type="text"
                      value={invoice.serviceDescription}
                      onChange={(e) =>
                        setInvoice({ ...invoice, serviceDescription: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>
              </Card>

              {/* Customer Details */}
              <Card className="gap-4 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
                <h3 className="border-b pb-2 text-base font-semibold dark:border-white/10">
                  Customer Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-slate-500">Customer Name</label>
                    <input
                      type="text"
                      value={invoice.customerName}
                      onChange={(e) =>
                        setInvoice({ ...invoice, customerName: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">Customer Phone</label>
                    <input
                      type="text"
                      value={invoice.customerPhone}
                      onChange={(e) =>
                        setInvoice({ ...invoice, customerPhone: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">Customer Email</label>
                    <input
                      type="email"
                      value={invoice.customerEmail}
                      onChange={(e) =>
                        setInvoice({ ...invoice, customerEmail: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">Customer Service Address</label>
                    <input
                      type="text"
                      value={invoice.customerAddress}
                      onChange={(e) =>
                        setInvoice({ ...invoice, customerAddress: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>
              </Card>

              {/* Labor & Service Charge */}
              <Card className="gap-4 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
                <h3 className="border-b pb-2 text-base font-semibold dark:border-white/10">
                  Labor & Professional Service Charge
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-slate-500">
                      Labor Fee / Service Charge (₹)
                    </label>
                    <input
                      type="number"
                      value={invoice.laborCharge}
                      onChange={(e) =>
                        setInvoice({
                          ...invoice,
                          laborCharge: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500">
                      Duration / Billable Hours
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={invoice.laborHours}
                      onChange={(e) =>
                        setInvoice({
                          ...invoice,
                          laborHours: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>
              </Card>

              {/* Materials & Parts */}
              <Card className="gap-4 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
                <div className="flex items-center justify-between border-b pb-2 dark:border-white/10">
                  <h3 className="text-base font-semibold">Materials & Spare Parts</h3>
                  <Button
                    onClick={handleAddMaterial}
                    size="xs"
                    className="gap-1 rounded-lg bg-indigo-600 text-white"
                  >
                    <FiPlus className="h-3.5 w-3.5" />
                    Add Item
                  </Button>
                </div>

                <div className="space-y-3">
                  {invoice.materials.map((m, idx) => (
                    <div
                      key={m.id}
                      className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:flex-row sm:items-center dark:border-white/5 dark:bg-neutral-800/40"
                    >
                      <span className="text-xs font-semibold text-slate-400">
                        #{idx + 1}
                      </span>
                      <input
                        type="text"
                        placeholder="Part or material description"
                        value={m.name}
                        onChange={(e) =>
                          handleUpdateMaterial(m.id, "name", e.target.value)
                        }
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/10 dark:bg-neutral-800"
                      />
                      <div className="flex items-center gap-2">
                        <div className="w-20">
                          <input
                            type="number"
                            min="1"
                            title="Qty"
                            value={m.quantity}
                            onChange={(e) =>
                              handleUpdateMaterial(
                                m.id,
                                "quantity",
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-center dark:border-white/10 dark:bg-neutral-800"
                          />
                        </div>
                        <span className="text-xs text-slate-400">×</span>
                        <div className="w-24">
                          <input
                            type="number"
                            title="Unit Price"
                            value={m.unitPrice}
                            onChange={(e) =>
                              handleUpdateMaterial(
                                m.id,
                                "unitPrice",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-right dark:border-white/10 dark:bg-neutral-800"
                          />
                        </div>
                        <span className="w-20 text-right text-xs font-semibold">
                          ₹{m.quantity * m.unitPrice}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMaterial(m.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {invoice.materials.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-400">
                      No materials added. Click "Add Item" above if materials were supplied.
                    </p>
                  )}
                </div>
              </Card>

              {/* Additional Charges */}
              <Card className="gap-4 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
                <div className="flex items-center justify-between border-b pb-2 dark:border-white/10">
                  <h3 className="text-base font-semibold">Additional Charges & Surcharges</h3>
                  <Button
                    onClick={handleAddAdditionalCharge}
                    size="xs"
                    variant="outline"
                    className="gap-1 rounded-lg"
                  >
                    <FiPlus className="h-3.5 w-3.5" />
                    Add Surcharge
                  </Button>
                </div>

                <div className="space-y-3">
                  {invoice.additionalCharges.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-neutral-800/40"
                    >
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          setInvoice((prev) => ({
                            ...prev,
                            additionalCharges: prev.additionalCharges.map((a) =>
                              a.id === item.id ? { ...a, description: val } : a
                            ),
                          }));
                        }}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/10 dark:bg-neutral-800"
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">₹</span>
                        <input
                          type="number"
                          value={item.amount}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setInvoice((prev) => ({
                              ...prev,
                              additionalCharges: prev.additionalCharges.map((a) =>
                                a.id === item.id ? { ...a, amount: val } : a
                              ),
                            }));
                          }}
                          className="w-28 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-right dark:border-white/10 dark:bg-neutral-800"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveAdditionalCharge(item.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right 1 col: Calculation, Taxes, Discounts & Provider details */}
            <div className="space-y-6">
              {/* Financial Calculation Summary */}
              <Card className="gap-4 rounded-2xl border-indigo-200/60 bg-gradient-to-br from-indigo-50/50 to-white p-5 shadow-sm dark:border-indigo-500/20 dark:from-neutral-900 dark:to-neutral-900/60">
                <h3 className="border-b pb-2 text-base font-bold text-indigo-950 dark:text-indigo-200">
                  Invoice Summary & Calculations
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-600 dark:text-neutral-400">
                    <span>Labor / Service:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{invoice.laborCharge.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-neutral-400">
                    <span>Materials Subtotal:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{materialsSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-neutral-400">
                    <span>Additional Surcharges:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{additionalSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Discount input */}
                  <div className="flex items-center justify-between border-t pt-2 dark:border-white/10">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Promotional Discount:
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-emerald-600">-₹</span>
                      <input
                        type="number"
                        value={invoice.discountAmount}
                        onChange={(e) =>
                          setInvoice({
                            ...invoice,
                            discountAmount: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-20 rounded border border-emerald-300 bg-white px-2 py-0.5 text-xs text-right font-medium text-emerald-700 dark:border-emerald-600/30 dark:bg-neutral-800 dark:text-emerald-300"
                      />
                    </div>
                  </div>

                  {/* Tax rate selector */}
                  <div className="flex items-center justify-between">
                    <span>GST Rate:</span>
                    <select
                      value={invoice.taxRatePercent}
                      onChange={(e) =>
                        setInvoice({
                          ...invoice,
                          taxRatePercent: parseInt(e.target.value) || 0,
                        })
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option value="0">0% (Exempt)</option>
                      <option value="5">5% GST</option>
                      <option value="12">12% GST</option>
                      <option value="18">18% GST (Standard)</option>
                      <option value="28">28% GST</option>
                    </select>
                  </div>

                  {invoice.taxRatePercent > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-neutral-400">
                      <span>GST Amount ({invoice.taxRatePercent}%):</span>
                      <span className="font-medium text-slate-800 dark:text-neutral-200">
                        +₹{taxAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}

                  {/* Grand total */}
                  <div className="border-t-2 border-indigo-200/80 pt-3 dark:border-indigo-500/30">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        Grand Total:
                      </span>
                      <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                        ₹{grandTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Includes all labor, verified materials and statutory taxes.
                    </p>
                  </div>
                </div>

                <Button
                  onClick={() => setActiveTab("preview")}
                  className="mt-2 w-full rounded-xl bg-indigo-600 font-semibold text-white shadow hover:bg-indigo-700"
                >
                  <FiEye className="mr-2 h-4 w-4" />
                  View Formatted Invoice
                </Button>
              </Card>

              {/* Provider Info Block */}
              <Card className="gap-3 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
                <h4 className="text-sm font-semibold">Provider Header Details</h4>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[11px] text-slate-400">Business Name</label>
                    <input
                      type="text"
                      value={invoice.providerBusinessName}
                      onChange={(e) =>
                        setInvoice({ ...invoice, providerBusinessName: e.target.value })
                      }
                      className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">GSTIN / Tax ID</label>
                    <input
                      type="text"
                      value={invoice.providerGstin}
                      onChange={(e) =>
                        setInvoice({ ...invoice, providerGstin: e.target.value })
                      }
                      className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">UPI Payment ID</label>
                    <input
                      type="text"
                      value={invoice.upiId}
                      onChange={(e) =>
                        setInvoice({ ...invoice, upiId: e.target.value })
                      }
                      className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {/* Tab 2: High-fidelity Professional Invoice Preview */}
        {activeTab === "preview" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            {/* Action Bar Above Invoice */}
            <div className="mb-4 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900/90">
              <div className="flex items-center gap-2">
                <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  Invoice Ready
                </Badge>
                <span className="text-xs text-slate-500">
                  Formatted for A4 Print & PDF Export
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={copyInvoiceLink}
                  size="sm"
                  variant="outline"
                  className="gap-1.5 rounded-xl border-slate-200"
                >
                  <FiCopy className="h-3.5 w-3.5" />
                  Copy Link
                </Button>
                <Button
                  onClick={handlePrint}
                  size="sm"
                  variant="outline"
                  className="gap-1.5 rounded-xl border-slate-200"
                >
                  <FiPrinter className="h-3.5 w-3.5" />
                  Print
                </Button>
                <Button
                  onClick={() => setShowSendModal(true)}
                  size="sm"
                  className="gap-1.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <FiSend className="h-3.5 w-3.5" />
                  Send to Customer
                </Button>
              </div>
            </div>

            {/* Printable Professional Invoice Sheet */}
            <div
              id="printable-invoice"
              className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 text-slate-800 shadow-xl transition-all sm:p-12 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
            >
              {/* Header: Company Logo / Name & Invoice Details */}
              <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-start dark:border-white/10">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white shadow-md shadow-indigo-500/25">
                      SH
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight">
                        {invoice.providerBusinessName}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                        Certified ServiceHub Pro Partner
                      </p>
                    </div>
                  </div>

                  <div className="space-y-0.5 text-xs text-slate-500 dark:text-neutral-400">
                    <p>{invoice.providerAddress}</p>
                    <p>Phone: {invoice.providerPhone} | Email: {invoice.providerEmail}</p>
                    <p className="font-mono text-[11px]">GSTIN: {invoice.providerGstin}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end">
                  <span className="text-2xl font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    TAX INVOICE
                  </span>
                  <p className="mt-1 font-mono text-sm font-semibold">
                    #{invoice.invoiceId}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-700/40 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <FiCheckCircle className="h-3.5 w-3.5" />
                    {invoice.status.toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Bill To & Job Overview */}
              <div className="grid gap-6 border-b border-slate-200 py-6 sm:grid-cols-2 dark:border-white/10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Billed To (Customer)
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                    {invoice.customerName}
                  </h3>
                  <div className="mt-1 space-y-0.5 text-xs text-slate-600 dark:text-neutral-400">
                    <p>{invoice.customerAddress}</p>
                    <p>Phone: {invoice.customerPhone}</p>
                    <p>Email: {invoice.customerEmail}</p>
                  </div>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Invoice Summary
                  </p>
                  <div className="mt-1 space-y-1 text-xs">
                    <p>
                      <span className="text-slate-400">Invoice Date:</span>{" "}
                      <span className="font-medium">{invoice.date}</span>
                    </p>
                    <p>
                      <span className="text-slate-400">Due Date:</span>{" "}
                      <span className="font-medium">{invoice.dueDate}</span>
                    </p>
                    <p>
                      <span className="text-slate-400">Payment Mode:</span>{" "}
                      <span className="font-medium">{invoice.paymentMethod}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Service description card */}
              <div className="my-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-neutral-800/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Service Executed
                  </span>
                  <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    Completed
                  </Badge>
                </div>
                <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {invoice.serviceName}
                </h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                  {invoice.serviceDescription}
                </p>
              </div>

              {/* Itemized Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase dark:border-white/10">
                      <th className="py-3 font-semibold">Item & Description</th>
                      <th className="py-3 text-center font-semibold">Type</th>
                      <th className="py-3 text-center font-semibold">Qty / Units</th>
                      <th className="py-3 text-right font-semibold">Rate</th>
                      <th className="py-3 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {/* Labor row */}
                    <tr>
                      <td className="py-3 font-medium text-slate-800 dark:text-neutral-200">
                        <div>Professional Labor & Diagnostics</div>
                        <div className="text-[11px] text-slate-400">
                          Execution time: {invoice.laborHours} hours
                        </div>
                      </td>
                      <td className="py-3 text-center text-slate-500">Service</td>
                      <td className="py-3 text-center text-slate-500">{invoice.laborHours} hrs</td>
                      <td className="py-3 text-right text-slate-500">
                        ₹{(invoice.laborCharge / (invoice.laborHours || 1)).toFixed(0)}/hr
                      </td>
                      <td className="py-3 text-right font-semibold text-slate-900 dark:text-white">
                        ₹{invoice.laborCharge.toLocaleString("en-IN")}
                      </td>
                    </tr>

                    {/* Materials rows */}
                    {invoice.materials.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3 font-medium text-slate-800 dark:text-neutral-200">
                          {m.name}
                        </td>
                        <td className="py-3 text-center text-slate-500">Material</td>
                        <td className="py-3 text-center text-slate-500">{m.quantity}</td>
                        <td className="py-3 text-right text-slate-500">
                          ₹{m.unitPrice.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 text-right font-semibold text-slate-900 dark:text-white">
                          ₹{(m.quantity * m.unitPrice).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}

                    {/* Additional charges */}
                    {invoice.additionalCharges.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 font-medium text-slate-800 dark:text-neutral-200">
                          {item.description}
                        </td>
                        <td className="py-3 text-center text-slate-500">Surcharge</td>
                        <td className="py-3 text-center text-slate-500">1</td>
                        <td className="py-3 text-right text-slate-500">
                          ₹{item.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 text-right font-semibold text-slate-900 dark:text-white">
                          ₹{item.amount.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bottom calculations & Payment Details */}
              <div className="mt-8 grid gap-8 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-white/10">
                {/* Left: Payment details & QR code */}
                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs dark:border-white/5 dark:bg-neutral-800/60">
                    <p className="font-bold text-slate-800 dark:text-neutral-200">
                      Payment Details / UPI
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                      VPA: {invoice.upiId}
                    </p>
                    <p className="mt-1 text-slate-500 dark:text-neutral-400">
                      Bank: HDFC Bank • IFSC: HDFC0001429
                    </p>
                    <p className="text-slate-500 dark:text-neutral-400">
                      Account: 50100294819283 (Sharma Pro Tech)
                    </p>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-400">
                    <p className="font-semibold text-slate-500 dark:text-neutral-300">
                      Terms & Conditions:
                    </p>
                    <p>• {invoice.notes}</p>
                    <p>• All parts carry standard manufacturer defect warranty.</p>
                  </div>
                </div>

                {/* Right: Totals block */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 text-slate-600 dark:text-neutral-400">
                    <span>Labor / Service Charge:</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      ₹{invoice.laborCharge.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-600 dark:text-neutral-400">
                    <span>Materials & Parts:</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      ₹{materialsSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  {additionalSubtotal > 0 && (
                    <div className="flex justify-between py-1 text-slate-600 dark:text-neutral-400">
                      <span>Additional Surcharges:</span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        ₹{additionalSubtotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                  {invoice.discountAmount > 0 && (
                    <div className="flex justify-between py-1 text-emerald-600 dark:text-emerald-400">
                      <span>Discount:</span>
                      <span className="font-medium">
                        -₹{invoice.discountAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                  {invoice.taxRatePercent > 0 && (
                    <>
                      <div className="flex justify-between py-1 text-slate-500 dark:text-neutral-400">
                        <span>CGST ({(invoice.taxRatePercent / 2).toFixed(1)}%):</span>
                        <span>₹{(taxAmount / 2).toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-500 dark:text-neutral-400">
                        <span>SGST ({(invoice.taxRatePercent / 2).toFixed(1)}%):</span>
                        <span>₹{(taxAmount / 2).toFixed(0)}</span>
                      </div>
                    </>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t-2 border-slate-900 pt-3 text-base font-extrabold text-slate-900 dark:border-white dark:text-white">
                    <span>Grand Total:</span>
                    <span className="text-xl text-indigo-600 dark:text-indigo-400">
                      ₹{grandTotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <div className="text-center">
                      <div className="h-10 w-32 border-b border-dashed border-slate-400 dark:border-neutral-600" />
                      <p className="mt-1 text-[10px] text-slate-400">
                        Authorized Signatory
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Modal: Send Invoice */}
        <AnimatePresence>
          {showSendModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
                      <FiSend className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold">Send Invoice</h3>
                      <p className="text-xs text-slate-500">#{invoice.invoiceId}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowSendModal(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-neutral-300">
                      Delivery Channel
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSendMethod("whatsapp");
                          setRecipientContact(invoice.customerPhone);
                        }}
                        className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 transition ${
                          sendMethod === "whatsapp"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "border-slate-200 dark:border-white/10"
                        }`}
                      >
                        <FiMessageSquare className="h-4 w-4" />
                        <span className="font-medium">WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSendMethod("email");
                          setRecipientContact(invoice.customerEmail);
                        }}
                        className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 transition ${
                          sendMethod === "email"
                            ? "border-indigo-500 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300"
                            : "border-slate-200 dark:border-white/10"
                        }`}
                      >
                        <FiMail className="h-4 w-4" />
                        <span className="font-medium">Email</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSendMethod("sms");
                          setRecipientContact(invoice.customerPhone);
                        }}
                        className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 transition ${
                          sendMethod === "sms"
                            ? "border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/40 dark:text-violet-300"
                            : "border-slate-200 dark:border-white/10"
                        }`}
                      >
                        <FiShare2 className="h-4 w-4" />
                        <span className="font-medium">SMS</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 dark:text-neutral-300">
                      Recipient Address / Phone
                    </label>
                    <input
                      type="text"
                      value={recipientContact}
                      onChange={(e) => setRecipientContact(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-slate-500 dark:border-white/5 dark:bg-neutral-800/40">
                    <p className="font-medium text-slate-700 dark:text-neutral-300">
                      Message Preview:
                    </p>
                    <p className="mt-1 text-[11px]">
                      "Dear {invoice.customerName}, your invoice #{invoice.invoiceId} for ₹
                      {grandTotal.toLocaleString("en-IN")} from{" "}
                      {invoice.providerBusinessName} is ready. View & pay securely: https://servicehub.in/i/{invoice.invoiceId}"
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setShowSendModal(false)}
                    variant="ghost"
                    size="sm"
                    className="rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSendInvoice}
                    size="sm"
                    className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    <FiSend className="mr-1.5 h-3.5 w-3.5" />
                    Dispatch Now
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </ProviderLayout>
  );
}
