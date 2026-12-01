"use client";

import React, { useMemo, useState } from "react";
import AdminLayout from "../Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheckCircle,
  FiEdit,
  FiPlus,
  FiSearch,
  FiTool,
  FiTrash2,
  FiX,
  FiLoader,
} from "react-icons/fi";
 
import { ServiceResponse } from "@/types/service";
import { useCreateService, useDeleteService, useServices, useUpdateService } from "@/hooks/ServiceHook";
import { useCategories } from "@/hooks/CategoryHook";

export default function ServicesManagement() {
  const [selectedCategoryId, setSelectedCategoryId] = useState("ALL");
  const [search, setSearch] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // React Query Hooks
  const { data: services = [], isLoading: isServicesLoading, isError } = useServices(
    undefined,
    selectedCategoryId !== "ALL" ? selectedCategoryId : undefined
  );
  const { data: categories = [] } = useCategories();

  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  // Add / Edit Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceResponse | null>(null);
  
  // Form Fields mapped to CreateServiceRequest & UpdateServiceRequest
  const [formName, setFormName] = useState("");
  const [formCategoryId, setFormCategoryId] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formDuration, setFormDuration] = useState("60");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = (service: ServiceResponse) => {
    updateMutation.mutate(
      {
        id: service.id,
        data: { isActive: !service.isActive },
      },
      {
        onSuccess: () => showToast(`Service active status updated to ${!service.isActive}.`),
        onError: () => showToast("Failed to update service status."),
      }
    );
  };

  const handleDeleteService = (id: string) => {
    if (confirm("Are you sure you want to remove this service from the catalog?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => showToast("Service removed successfully."),
        onError: () => showToast("Failed to delete service."),
      });
    }
  };

  const handleOpenAdd = () => {
    setEditingService(null);
    setFormName("");
    setFormCategoryId(categories[0]?.id || "");
    setFormPrice("299");
    setFormDesc("");
    setFormDuration("60");
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (s: ServiceResponse) => {
    setEditingService(s);
    setFormName(s.name);
    setFormCategoryId(s.categoryId);
    setFormPrice(s.basePrice.toString());
    setFormDesc(s.description || "");
    setFormDuration(s.estimatedDurationMinutes.toString());
    setIsEditorOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCategoryId) return;

    if (editingService) {
      updateMutation.mutate(
        {
          id: editingService.id,
          data: {
            name: formName,
            categoryId: formCategoryId,
            basePrice: Number(formPrice),
            description: formDesc,
            estimatedDurationMinutes: Number(formDuration),
          },
        },
        {
          onSuccess: () => {
            showToast(`Updated service "${formName}"`);
            setIsEditorOpen(false);
          },
          onError: () => showToast("Failed to update service."),
        }
      );
    } else {
      createMutation.mutate(
        {
          name: formName,
          categoryId: formCategoryId,
          basePrice: Number(formPrice),
          description: formDesc,
          estimatedDurationMinutes: Number(formDuration),
        },
        {
          onSuccess: () => {
            showToast(`Created new service SKU "${formName}"`);
            setIsEditorOpen(false);
          },
          onError: () => showToast("Failed to create service."),
        }
      );
    }
  };

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      return (
        !search.trim() ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(search.toLowerCase()))
      );
    });
  }, [services, search]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Toast */}
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-xl">
            <FiCheckCircle className="h-4 w-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                Marketplace SKUs
              </Badge>
              <span className="text-xs text-slate-500">
                {services.length} Active Catalog Offerings
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Services & Catalog Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">
              Manage base quotes, categories, duration, and pricing directly from live services catalog.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleOpenAdd}
              className="h-9 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700"
            >
              <FiPlus className="mr-1.5 h-3.5 w-3.5" />
              + Add New Service SKU
            </Button>
          </div>
        </div>

        {/* Filters Bar */}
        <Card className="p-4 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search service name, description..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              {/* Category Filter */}
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Services Data Table */}
        <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
          <div className="overflow-x-auto">
            {isServicesLoading ? (
              <div className="flex items-center justify-center py-12 text-slate-500">
                <FiLoader className="mr-2 h-5 w-5 animate-spin" />
                <span>Loading real-time services...</span>
              </div>
            ) : isError ? (
              <div className="py-8 text-center text-rose-500 font-semibold text-xs">
                Failed to load services from backend service catalog.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase dark:border-white/10 dark:bg-neutral-800/50 dark:text-neutral-400">
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-center">Duration</th>
                    <th className="py-3 px-4 text-right">Base Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredServices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No service records found.
                      </td>
                    </tr>
                  ) : (
                    filteredServices.map((s) => (
                      <tr
                        key={s.id}
                        className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      >
                        {/* Service Name & Desc */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 font-bold dark:bg-indigo-500/15 dark:text-indigo-400">
                              <FiTool className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {s.name}
                              </p>
                              <span className="text-[10px] text-slate-400 truncate max-w-[220px] block">
                                {s.description || "No description provided."}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                            {s.categoryName || s.categoryId}
                          </Badge>
                        </td>

                        {/* Duration */}
                        <td className="py-3 px-4 text-center font-bold text-slate-800 dark:text-neutral-200">
                          {s.estimatedDurationMinutes} mins
                        </td>

                        {/* Base Price */}
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{s.basePrice}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(s)}
                            disabled={updateMutation.isPending}
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                              s.isActive
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-neutral-800 dark:text-neutral-400"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                s.isActive ? "bg-emerald-500" : "bg-slate-400"
                              }`}
                            />
                            {s.isActive ? "ACTIVE" : "INACTIVE"}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenEdit(s)}
                              className="h-7 px-2.5 text-xs font-semibold"
                            >
                              <FiEdit className="mr-1 h-3 w-3" />
                              Edit
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDeleteService(s.id)}
                              disabled={deleteMutation.isPending}
                              aria-label="Delete service"
                              className="h-7 w-7 text-slate-400 hover:text-rose-600"
                            >
                              <FiTrash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      {/* Add / Edit Service Modal */}
      <AnimatePresence>
        {isEditorOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Service Editor Modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditorOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
            >
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <FiX className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <FiTool className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {editingService ? "Edit Service SKU" : "Create New Service"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure service name, category, pricing, and estimated duration
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveService} className="space-y-4 text-xs">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                    Service Title / Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. AC Deep Cleaning & Jet Wash"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                      Category
                    </label>
                    <select
                      required
                      value={formCategoryId}
                      onChange={(e) => setFormCategoryId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option value="" disabled>Select category</option>
                      {categories.map((c:any) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                      Starting Base Price (INR)
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="0.01"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      placeholder="e.g. 399"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                    Estimated Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    placeholder="e.g. 60"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                    Detailed Scope Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Describe diagnostic checks, parts included, warranty..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditorOpen(false)}
                    className="h-9 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="h-9 rounded-xl bg-indigo-600 px-5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    {createMutation.isPending || updateMutation.isPending ? (
                      <FiLoader className="h-4 w-4 animate-spin" />
                    ) : (
                      "Save Service SKU"
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}