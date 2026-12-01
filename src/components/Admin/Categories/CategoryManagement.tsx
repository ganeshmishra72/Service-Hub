"use client";

import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FiDroplet,
  FiZap,
  FiHome,
  FiBox,
  FiWind,
  FiTool,
  FiShield,
  FiEdit,
  FiSearch,
  FiPlus,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiX,
  FiGrid,
  FiTag,
  FiStar,
  FiAlertTriangle,
  FiCheck,
  FiChevronDown,
  FiLoader,
} from "react-icons/fi";

import type {
  CategoryResponse,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/types/Categoru";

import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/CategoryHook";

// ─── Constants ────────────────────────────────────────────────────────────────

const ICON_OPTIONS = [
  { label: "Tag", value: "FiTag", Icon: FiTag },
  { label: "Droplet", value: "FiDroplet", Icon: FiDroplet },
  { label: "Zap", value: "FiZap", Icon: FiZap },
  { label: "Home", value: "FiHome", Icon: FiHome },
  { label: "Box", value: "FiBox", Icon: FiBox },
  { label: "Wind", value: "FiWind", Icon: FiWind },
  { label: "Tool", value: "FiTool", Icon: FiTool },
  { label: "Shield", value: "FiShield", Icon: FiShield },
  { label: "Edit", value: "FiEdit", Icon: FiEdit },
  { label: "Star", value: "FiStar", Icon: FiStar },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getIconComponent(iconName?: string | null) {
  const map: Record<string, React.ElementType> = {
    FiDroplet,
    FiZap,
    FiHome,
    FiBox,
    FiWind,
    FiTool,
    FiShield,
    FiEdit,
    FiStar,
    FiTag,
  };
  return (iconName && map[iconName]) ? map[iconName] : FiTag;
}

function formatDate(dateStr?: string) {
  if (!dateStr) return "N/A";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  sub,
  Icon,
  accent,
  delay,
}: {
  label: string;
  value: string | number;
  sub: string;
  Icon: React.ElementType;
  accent: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="bg-white/90 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-white/10 rounded-xl p-4 flex items-start gap-4 shadow-sm"
    >
      <div className={`p-2.5 rounded-lg bg-gradient-to-br ${accent} shadow`}>
        <Icon className="text-white text-lg" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-slate-800 dark:text-white leading-tight">
          {value}
        </p>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          {label}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          {sub}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Category Card ────────────────────────────────────────────────────────────

function CategoryCard({
  category,
  index,
  onEdit,
  onDelete,
  onToggle,
  isToggling,
}: {
  category: CategoryResponse;
  index: number;
  onEdit: (c: CategoryResponse) => void;
  onDelete: (c: CategoryResponse) => void;
  onToggle: (category: CategoryResponse) => void;
  isToggling: boolean;
}) {
  const IconComp = getIconComponent(category.iconUrl);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      layout
      className="group relative bg-white/90 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-white/10 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
    >
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow shrink-0">
                <IconComp className="text-white text-xl" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white text-sm leading-tight">
                  {category.name}
                </h3>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                  ID: {category.id.slice(0, 8)}...
                </span>
              </div>
            </div>
            <span
              className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                category.isActive
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              }`}
            >
              {category.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4 min-h-[2.5rem]">
            {category.description || "No description provided."}
          </p>
        </div>

        <div>
          {/* Dates Metadata */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 py-2 border-t border-slate-100 dark:border-white/5 mb-3">
            <span>Created: {formatDate(category.createdAt)}</span>
            <span>Updated: {formatDate(category.updatedAt)}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100 dark:border-white/5">
            <button
              onClick={() => onEdit(category)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
              title="Edit category"
            >
              <FiEdit className="text-sm" />
            </button>
            <button
              onClick={() => onToggle(category)}
              disabled={isToggling}
              className={`p-1.5 rounded-lg transition-colors ${
                category.isActive
                  ? "text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                  : "text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              } disabled:opacity-50`}
              title={category.isActive ? "Deactivate category" : "Activate category"}
            >
              {category.isActive ? (
                <FiEyeOff className="text-sm" />
              ) : (
                <FiEye className="text-sm" />
              )}
            </button>
            <button
              onClick={() => onDelete(category)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
              title="Delete category"
            >
              <FiTrash2 className="text-sm" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Add / Edit Modal ─────────────────────────────────────────────────────────

interface ModalFormState {
  name: string;
  description: string;
  iconUrl: string;
  isActive: boolean;
}

function AddEditCategoryModal({
  editTarget,
  onClose,
  onSave,
  isLoading,
}: {
  editTarget: CategoryResponse | null;
  onClose: () => void;
  onSave: (data: ModalFormState) => void;
  isLoading: boolean;
}) {
  const isEdit = editTarget !== null;
  const [form, setForm] = useState<ModalFormState>({
    name: editTarget?.name ?? "",
    description: editTarget?.description ?? "",
    iconUrl: editTarget?.iconUrl ?? "FiTag",
    isActive: editTarget?.isActive ?? true,
  });
  const [iconOpen, setIconOpen] = useState(false);

  const SelectedIcon = getIconComponent(form.iconUrl);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 dark:border-white/10 max-h-[90vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-white/10">
          <h2 className="font-semibold text-slate-800 dark:text-white text-base">
            {isEdit ? "Edit Category" : "Add New Category"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <FiX className="text-base" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Category Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Plumbing, Electrical, Cleaning"
              className="w-full text-sm border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Brief description of services offered in this category..."
              className="w-full text-sm border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition resize-none"
            />
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Icon Key / Selection
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIconOpen((v) => !v)}
                className="w-full flex items-center gap-2 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 text-slate-700 dark:text-slate-300 text-sm focus:outline-none hover:border-indigo-400 transition"
              >
                <SelectedIcon className="text-indigo-500 shrink-0" />
                <span className="flex-1 text-left truncate">{form.iconUrl}</span>
                <FiChevronDown className="text-slate-400 shrink-0 text-xs" />
              </button>
              <AnimatePresence>
                {iconOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute z-10 top-full mt-1 w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-white/10 rounded-lg shadow-lg overflow-hidden max-h-48 overflow-y-auto"
                  >
                    {ICON_OPTIONS.map(({ label, value, Icon: Ic }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setForm((f) => ({ ...f, iconUrl: value }));
                          setIconOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors ${
                          form.iconUrl === value
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <Ic className="shrink-0" />
                        <span>{label}</span>
                        {form.iconUrl === value && (
                          <FiCheck className="ml-auto text-indigo-500 text-xs" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Status Toggle (Only visible when editing or required) */}
          {isEdit && (
            <div className="flex items-center justify-between py-2 px-3 bg-slate-50 dark:bg-neutral-800/50 rounded-lg border border-slate-100 dark:border-white/5">
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Status
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  {form.isActive
                    ? "Category is active and visible"
                    : "Category is disabled"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                  form.isActive
                    ? "bg-emerald-500"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              >
                <motion.div
                  animate={{ x: form.isActive ? 20 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow"
                />
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-slate-100 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-slate-200 dark:border-white/10 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(form)}
            disabled={!form.name.trim() || isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            {isLoading && <FiLoader className="animate-spin text-sm" />}
            {isEdit ? "Save Changes" : "Create Category"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Delete Confirm Dialog ────────────────────────────────────────────────────

function DeleteConfirmDialog({
  category,
  onClose,
  onConfirm,
  isLoading,
}: {
  category: CategoryResponse;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl w-full max-w-sm border border-slate-200 dark:border-white/10 p-6"
      >
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
            <FiAlertTriangle className="text-rose-500 text-xl" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-white text-base mb-1">
              Delete Category?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                &ldquo;{category.name}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3 w-full mt-1">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 py-2 text-sm border border-slate-200 dark:border-white/10 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 py-2 text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading && <FiLoader className="animate-spin text-sm" />}
              Delete
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CategoryManagement() {
  const { data: categories = [], isLoading, isError } = useCategories();

  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<CategoryResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryResponse | null>(null);

  // ── Derived ──
  const filtered = useMemo(() => {
    const q = search.toLowerCase();

    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const kpis = useMemo(() => {
    const active = categories.filter((c) => c.isActive);

    return {
      total: categories.length,
      active: active.length,
      inactive: categories.length - active.length,
    };
  }, [categories]);

  // ── Handlers ──
  const openAdd = () => {
    setEditTarget(null);
    setShowModal(true);
  };

  const openEdit = (c: CategoryResponse) => {
    setEditTarget(c);
    setShowModal(true);
  };

  const handleSave = (form: ModalFormState) => {
    if (editTarget) {
      const updateData: UpdateCategoryRequest = {
        name: form.name,
        description: form.description,
        iconUrl: form.iconUrl,
        isActive: form.isActive,
      };

      updateCategoryMutation.mutate(
        { id: editTarget.id, request: updateData },
        {
          onSuccess: () => {
            setShowModal(false);
            setEditTarget(null);
          },
        }
      );
    } else {
      const createData: CreateCategoryRequest = {
        name: form.name,
        description: form.description,
        iconUrl: form.iconUrl,
      };

      createCategoryMutation.mutate(createData, {
        onSuccess: () => {
          setShowModal(false);
        },
      });
    }
  };

  const handleToggle = (category: CategoryResponse) => {
    updateCategoryMutation.mutate({
      id: category.id,
      request: {
        isActive: !category.isActive,
      },
    });
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;

    deleteCategoryMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
      },
    });
  };

  const isMutating =
    createCategoryMutation.isPending || updateCategoryMutation.isPending;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Category Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Organize and manage service categories across your application
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl shadow-sm transition-colors"
        >
          <FiPlus className="text-base" />
          <span>Add Category</span>
        </button>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Categories"
          value={kpis.total}
          sub="All registered categories"
          Icon={FiGrid}
          accent="from-indigo-500 to-purple-500"
          delay={0}
        />
        <KpiCard
          label="Active Categories"
          value={kpis.active}
          sub="Currently visible to users"
          Icon={FiCheck}
          accent="from-emerald-500 to-teal-500"
          delay={0.05}
        />
        <KpiCard
          label="Inactive Categories"
          value={kpis.inactive}
          sub="Disabled / Hidden"
          Icon={FiEyeOff}
          accent="from-amber-500 to-orange-500"
          delay={0.1}
        />
      </div>

      {/* Controls & Search */}
      <div className="flex items-center justify-between gap-4 bg-white/50 dark:bg-neutral-900/50 p-2 rounded-xl border border-slate-200/60 dark:border-white/10">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name or description..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-neutral-800 border border-slate-200 dark:border-white/10 rounded-lg text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
          />
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
          <FiLoader className="text-3xl animate-spin text-indigo-500" />
          <p className="text-sm">Fetching categories...</p>
        </div>
      ) : isError ? (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900/30 rounded-xl p-6 text-center text-rose-600 dark:text-rose-400">
          <FiAlertTriangle className="text-2xl mx-auto mb-2" />
          <p className="text-sm font-medium">Failed to load categories.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white/50 dark:bg-neutral-900/50 rounded-xl border border-slate-200/60 dark:border-white/10 p-12 text-center text-slate-400">
          <FiGrid className="text-3xl mx-auto mb-2 opacity-50" />
          <p className="text-sm font-medium">No categories found</p>
          <p className="text-xs text-slate-400 mt-1">
            Try adjusting your search criteria or add a new category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((cat, idx) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                index={idx}
                onEdit={openEdit}
                onDelete={(c) => setDeleteTarget(c)}
                onToggle={handleToggle}
                isToggling={updateCategoryMutation.isPending}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <AddEditCategoryModal
            editTarget={editTarget}
            onClose={() => {
              setShowModal(false);
              setEditTarget(null);
            }}
            onSave={handleSave}
            isLoading={isMutating}
          />
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <DeleteConfirmDialog
            category={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDeleteConfirm}
            isLoading={deleteCategoryMutation.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
