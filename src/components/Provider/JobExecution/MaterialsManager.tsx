// components/Provider/JobExecution/MaterialsManager.tsx
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FiPackage,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiDollarSign,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiFileText,
  FiHelpCircle,
  FiTrendingUp,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { MaterialItem } from "@/types/jobExecution";
import { COMMON_MATERIALS_SUGGESTIONS } from "./jobExecutionData";
import toast from "react-hot-toast";

interface MaterialsManagerProps {
  materials: MaterialItem[];
  baseServicePrice: number;
  onAddMaterial: (material: MaterialItem) => void;
  onEditMaterial: (id: string, updated: Partial<MaterialItem>) => void;
  onRemoveMaterial: (id: string) => void;
}

interface FormState {
  name: string;
  quantity: number | string;
  unitPrice: number | string;
  notes: string;
  category: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  quantity: 1,
  unitPrice: "",
  notes: "",
  category: "Spares",
};

export default function MaterialsManager({
  materials,
  baseServicePrice,
  onAddMaterial,
  onEditMaterial,
  onRemoveMaterial,
}: MaterialsManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);

  // Computed total for the currently active form
  const formCalculatedTotal = useMemo(() => {
    const qty = Number(formData.quantity) || 0;
    const price = Number(formData.unitPrice) || 0;
    return qty * price;
  }, [formData.quantity, formData.unitPrice]);

  // Overall calculations in UI
  const materialsSubtotal = useMemo(() => {
    return materials.reduce((acc, item) => acc + (item.total || 0), 0);
  }, [materials]);

  const taxGst = useMemo(() => {
    // 18% GST on materials
    return Math.round(materialsSubtotal * 0.18);
  }, [materialsSubtotal]);

  const grandTotal = useMemo(() => {
    return baseServicePrice + materialsSubtotal + taxGst;
  }, [baseServicePrice, materialsSubtotal, taxGst]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: MaterialItem) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      notes: item.notes || "",
      category: item.category || "Spares",
    });
    setModalOpen(true);
  };

  const handleSelectSuggestion = (suggestion: { name: string; price: number; category: string }) => {
    setFormData((prev) => ({
      ...prev,
      name: suggestion.name,
      unitPrice: suggestion.price,
      category: suggestion.category,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter material name");
      return;
    }
    const qty = Number(formData.quantity) || 1;
    const price = Number(formData.unitPrice) || 0;
    const total = qty * price;

    if (editingId) {
      onEditMaterial(editingId, {
        name: formData.name.trim(),
        quantity: qty,
        unitPrice: price,
        total,
        notes: formData.notes.trim(),
        category: formData.category,
      });
      toast.success("Material updated");
    } else {
      const newItem: MaterialItem = {
        id: `mat-${Date.now()}`,
        name: formData.name.trim(),
        quantity: qty,
        unitPrice: price,
        total,
        notes: formData.notes.trim(),
        category: formData.category,
        addedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      onAddMaterial(newItem);
      toast.success("Material added to invoice");
    }

    setModalOpen(false);
  };

  return (
    <Card className="rounded-3xl border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-xl sm:p-7 dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/20">
      {/* Header and Add Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-neutral-50 sm:text-2xl">
              Parts & Materials Used
            </h2>
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300">
              {materials.length} Items Added
            </Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-neutral-400">
            Log replacement parts, consumables, and spares with automated price calculation.
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          className="h-11 gap-2 rounded-2xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-700"
        >
          <FiPlus className="h-4 w-4" />
          Add Part / Material
        </Button>
      </div>

      {/* Clean Itemized List Table/Cards */}
      <div className="mt-6">
        {materials.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-10 text-center dark:border-white/10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-neutral-500">
              <FiPackage className="h-6 w-6" />
            </span>
            <p className="mt-3 text-sm font-bold text-slate-800 dark:text-neutral-200">
              No extra parts added yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
              Only standard service charge applies unless additional parts are used.
            </p>
            <Button
              size="sm"
              onClick={handleOpenAdd}
              className="mt-4 h-9 gap-1.5 rounded-xl bg-indigo-600 text-xs font-semibold text-white"
            >
              <FiPlus className="h-3.5 w-3.5" /> Add First Item
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-neutral-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-400">
                  <tr>
                    <th className="px-5 py-3.5">Material Name & Notes</th>
                    <th className="px-4 py-3.5 text-center">Qty</th>
                    <th className="px-4 py-3.5 text-right">Unit Price</th>
                    <th className="px-5 py-3.5 text-right">Total</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {materials.map((mat) => (
                    <tr
                      key={mat.id}
                      className="group transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900 dark:text-neutral-100">
                          {mat.name}
                        </div>
                        {mat.notes ? (
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                            {mat.notes}
                          </p>
                        ) : null}
                        <span className="mt-1 inline-block text-[11px] text-slate-400 dark:text-neutral-500">
                          Added at {mat.addedAt}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800 dark:bg-white/10 dark:text-neutral-200">
                          {mat.quantity}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right font-medium text-slate-700 dark:text-neutral-300">
                        ₹{mat.unitPrice}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <span className="font-extrabold text-slate-900 dark:text-neutral-50">
                          ₹{mat.total}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(mat)}
                            title="Edit Item"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-neutral-400 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
                          >
                            <FiEdit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveMaterial(mat.id);
                              toast.success("Item removed");
                            }}
                            title="Remove Item"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-neutral-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Automatically Calculated Totals Card */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-5 dark:border-white/10 dark:from-neutral-900 dark:to-indigo-950/20">
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 dark:border-white/10">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
            <FiTrendingUp className="h-4 w-4 text-indigo-600" />
            Billing Breakdown (Auto-Calculated)
          </span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">
            Updated in real-time
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-white p-3.5 shadow-sm dark:bg-white/5">
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              Base Service Fee
            </span>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-neutral-100">
              ₹{baseServicePrice}
            </p>
          </div>

          <div className="rounded-xl bg-white p-3.5 shadow-sm dark:bg-white/5">
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              Parts & Materials ({materials.length})
            </span>
            <p className="mt-1 text-lg font-bold text-indigo-600 dark:text-indigo-400">
              ₹{materialsSubtotal}
            </p>
          </div>

          <div className="rounded-xl bg-white p-3.5 shadow-sm dark:bg-white/5">
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              Estimated GST (18%)
            </span>
            <p className="mt-1 text-lg font-bold text-slate-700 dark:text-neutral-300">
              ₹{taxGst}
            </p>
          </div>

          <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-3.5 text-white shadow-md">
            <span className="text-xs font-medium text-emerald-100">
              Grand Total To Collect
            </span>
            <p className="mt-1 text-xl font-extrabold tracking-tight">
              ₹{grandTotal}
            </p>
          </div>
        </div>
      </div>

      {/* Add / Edit Material Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                    <FiPackage className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-neutral-50">
                      {editingId ? "Edit Part / Material" : "Add New Part / Material"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Totals calculate automatically from quantity and unit price
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              {/* Suggestions Chips (Quick Pick) */}
              {!editingId && (
                <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-3 dark:border-white/5 dark:bg-white/[0.02]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Suggestions:
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {COMMON_MATERIALS_SUGGESTIONS.slice(0, 5).map((sugg) => (
                      <button
                        key={sugg.name}
                        type="button"
                        onClick={() => handleSelectSuggestion(sugg)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-300"
                      >
                        {sugg.name} • ₹{sugg.price}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Form Body */}
              <form onSubmit={handleSave} className="space-y-4 p-6">
                {/* Material Name */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                    Material / Part Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="E.g., Sediment Filter 10-inch, 1/2 Brass Valve..."
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                </div>

                {/* Quantity & Unit Price Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      required
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData({ ...formData, quantity: e.target.value })
                      }
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                      Unit Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.unitPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, unitPrice: e.target.value })
                      }
                      placeholder="Price per unit"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
                    />
                  </div>
                </div>

                {/* Calculated Item Total Box */}
                <div className="flex items-center justify-between rounded-xl bg-indigo-50/80 px-4 py-3 dark:bg-indigo-500/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
                    Calculated Item Total:
                  </span>
                  <span className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
                    ₹{formCalculatedTotal}
                  </span>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                    Notes / Specification (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="E.g., Brand name, warranty, part replaced..."
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                    className="h-11 rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="h-11 gap-2 rounded-xl bg-indigo-600 px-6 font-bold text-white hover:bg-indigo-700"
                  >
                    <FiCheck className="h-4 w-4" />
                    {editingId ? "Update Item" : "Add to List"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
