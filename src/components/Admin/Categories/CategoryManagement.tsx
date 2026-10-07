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
  FiUsers,
  FiBookOpen,
  FiStar,
  FiDollarSign,
  FiAlertTriangle,
  FiCheck,
  FiChevronDown,
} from "react-icons/fi";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  servicesCount: number;
  providersCount: number;
  bookingsCount: number;
  avgRating: number;
  monthlyRevenue: number;
  isEnabled: boolean;
  createdAt: string;
  lastUpdated: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const INITIAL_CATEGORIES: Category[] = [
  {
    id: "cat-001",
    name: "Plumbing",
    slug: "plumbing",
    description:
      "Pipe repairs, leak fixes, tap installations, drain cleaning, and water heater servicing across homes and offices.",
    icon: "FiDroplet",
    color: "from-blue-500 to-cyan-400",
    servicesCount: 18,
    providersCount: 342,
    bookingsCount: 12450,
    avgRating: 4.6,
    monthlyRevenue: 1840000,
    isEnabled: true,
    createdAt: "2023-04-12",
    lastUpdated: "2026-09-28",
  },
  {
    id: "cat-002",
    name: "Electrical",
    slug: "electrical",
    description:
      "Wiring, switchboard repairs, fan installation, circuit breaker fixes, and full electrical inspections.",
    icon: "FiZap",
    color: "from-yellow-500 to-amber-400",
    servicesCount: 14,
    providersCount: 287,
    bookingsCount: 10820,
    avgRating: 4.5,
    monthlyRevenue: 1560000,
    isEnabled: true,
    createdAt: "2023-04-12",
    lastUpdated: "2026-09-30",
  },
  {
    id: "cat-003",
    name: "Home Cleaning",
    slug: "home-cleaning",
    description:
      "Deep cleaning, bathroom sanitisation, sofa & carpet cleaning, kitchen degreasing, and move-in/out cleaning packages.",
    icon: "FiHome",
    color: "from-emerald-500 to-teal-400",
    servicesCount: 9,
    providersCount: 198,
    bookingsCount: 18340,
    avgRating: 4.7,
    monthlyRevenue: 2210000,
    isEnabled: true,
    createdAt: "2023-04-12",
    lastUpdated: "2026-10-01",
  },
  {
    id: "cat-004",
    name: "Carpentry & Furniture",
    slug: "carpentry-furniture",
    description:
      "Custom furniture assembly, wooden repairs, modular wardrobe fitting, door frame work, and cabinet installations.",
    icon: "FiBox",
    color: "from-orange-500 to-red-400",
    servicesCount: 12,
    providersCount: 156,
    bookingsCount: 6230,
    avgRating: 4.4,
    monthlyRevenue: 980000,
    isEnabled: true,
    createdAt: "2023-06-08",
    lastUpdated: "2026-09-22",
  },
  {
    id: "cat-005",
    name: "AC & HVAC Repair",
    slug: "ac-hvac-repair",
    description:
      "AC installation, gas refilling, filter cleaning, duct maintenance, and annual AMC plans for split and window units.",
    icon: "FiWind",
    color: "from-sky-500 to-indigo-400",
    servicesCount: 8,
    providersCount: 124,
    bookingsCount: 8910,
    avgRating: 4.5,
    monthlyRevenue: 1320000,
    isEnabled: true,
    createdAt: "2023-05-15",
    lastUpdated: "2026-09-25",
  },
  {
    id: "cat-006",
    name: "Appliance Repair",
    slug: "appliance-repair",
    description:
      "Washing machine, refrigerator, microwave, dishwasher, and geyser repair with genuine spare parts and warranty.",
    icon: "FiTool",
    color: "from-purple-500 to-violet-400",
    servicesCount: 16,
    providersCount: 209,
    bookingsCount: 7640,
    avgRating: 4.3,
    monthlyRevenue: 1140000,
    isEnabled: true,
    createdAt: "2023-05-20",
    lastUpdated: "2026-09-29",
  },
  {
    id: "cat-007",
    name: "Pest Control",
    slug: "pest-control",
    description:
      "Cockroach, termite, rodent, bed bug, and mosquito control services using eco-friendly, certified chemical treatments.",
    icon: "FiShield",
    color: "from-lime-500 to-green-500",
    servicesCount: 7,
    providersCount: 89,
    bookingsCount: 4120,
    avgRating: 4.2,
    monthlyRevenue: 620000,
    isEnabled: true,
    createdAt: "2023-07-03",
    lastUpdated: "2026-09-18",
  },
  {
    id: "cat-008",
    name: "RO & Water Purifier",
    slug: "ro-water-purifier",
    description:
      "RO installation, membrane replacement, annual maintenance, UV filter upgrade, and purifier servicing for all brands.",
    icon: "FiDroplet",
    color: "from-cyan-500 to-blue-400",
    servicesCount: 6,
    providersCount: 74,
    bookingsCount: 3280,
    avgRating: 4.4,
    monthlyRevenue: 490000,
    isEnabled: true,
    createdAt: "2023-08-11",
    lastUpdated: "2026-09-15",
  },
  {
    id: "cat-009",
    name: "Painting",
    slug: "painting",
    description:
      "Interior and exterior wall painting, waterproofing, texture finishes, and wood polishing for residential and commercial spaces.",
    icon: "FiEdit",
    color: "from-pink-500 to-rose-400",
    servicesCount: 5,
    providersCount: 62,
    bookingsCount: 2160,
    avgRating: 4.1,
    monthlyRevenue: 340000,
    isEnabled: false,
    createdAt: "2023-09-22",
    lastUpdated: "2026-08-30",
  },
];

const ICON_OPTIONS = [
  { label: "Droplet", value: "FiDroplet", Icon: FiDroplet },
  { label: "Zap", value: "FiZap", Icon: FiZap },
  { label: "Home", value: "FiHome", Icon: FiHome },
  { label: "Box", value: "FiBox", Icon: FiBox },
  { label: "Wind", value: "FiWind", Icon: FiWind },
  { label: "Tool", value: "FiTool", Icon: FiTool },
  { label: "Shield", value: "FiShield", Icon: FiShield },
  { label: "Edit", value: "FiEdit", Icon: FiEdit },
  { label: "Star", value: "FiStar", Icon: FiStar },
  { label: "Tag", value: "FiTag", Icon: FiTag },
];

const COLOR_OPTIONS = [
  { label: "Blue → Cyan", value: "from-blue-500 to-cyan-400" },
  { label: "Yellow → Amber", value: "from-yellow-500 to-amber-400" },
  { label: "Emerald → Teal", value: "from-emerald-500 to-teal-400" },
  { label: "Orange → Red", value: "from-orange-500 to-red-400" },
  { label: "Sky → Indigo", value: "from-sky-500 to-indigo-400" },
  { label: "Purple → Violet", value: "from-purple-500 to-violet-400" },
  { label: "Lime → Green", value: "from-lime-500 to-green-500" },
  { label: "Cyan → Blue", value: "from-cyan-500 to-blue-400" },
  { label: "Pink → Rose", value: "from-pink-500 to-rose-400" },
  { label: "Indigo → Purple", value: "from-indigo-500 to-purple-400" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getIconComponent(iconName: string) {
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
  return map[iconName] ?? FiTag;
}

function formatCurrency(amount: number) {
  if (amount >= 1000000) return `₹${(amount / 1000000).toFixed(1)}M`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return `${n}`;
}

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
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
  value: string;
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
}: {
  category: Category;
  index: number;
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
  onToggle: (id: string) => void;
}) {
  const IconComp = getIconComponent(category.icon);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      layout
      className="group relative bg-white/90 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-white/10 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      {/* Top gradient accent bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${category.color}`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center shadow`}
            >
              <IconComp className="text-white text-xl" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-white text-sm leading-tight">
                {category.name}
              </h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                /{category.slug}
              </span>
            </div>
          </div>
          <span
            className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
              category.isEnabled
                ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
            }`}
          >
            {category.isEnabled ? "Active" : "Disabled"}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4">
          {category.description}
        </p>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="text-center">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {category.servicesCount}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Services
            </p>
          </div>
          <div className="text-center border-l border-slate-100 dark:border-white/5">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {category.providersCount}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Providers
            </p>
          </div>
          <div className="text-center border-l border-slate-100 dark:border-white/5">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {formatCount(category.bookingsCount)}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Bookings
            </p>
          </div>
          <div className="text-center border-l border-slate-100 dark:border-white/5">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-0.5">
              <FiStar className="text-amber-400 text-xs" />
              {category.avgRating}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Rating
            </p>
          </div>
        </div>

        {/* Footer: Revenue + Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Revenue/mo
            </span>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">
              {formatCurrency(category.monthlyRevenue)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(category)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
              title="Edit category"
            >
              <FiEdit className="text-sm" />
            </button>
            <button
              onClick={() => onToggle(category.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                category.isEnabled
                  ? "text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                  : "text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              }`}
              title={category.isEnabled ? "Disable category" : "Enable category"}
            >
              {category.isEnabled ? (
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
  slug: string;
  description: string;
  icon: string;
  color: string;
  isEnabled: boolean;
}

function AddEditCategoryModal({
  editTarget,
  onClose,
  onSave,
}: {
  editTarget: Category | null;
  onClose: () => void;
  onSave: (data: ModalFormState, id?: string) => void;
}) {
  const isEdit = editTarget !== null;
  const [form, setForm] = useState<ModalFormState>({
    name: editTarget?.name ?? "",
    slug: editTarget?.slug ?? "",
    description: editTarget?.description ?? "",
    icon: editTarget?.icon ?? "FiTag",
    color: editTarget?.color ?? "from-indigo-500 to-purple-400",
    isEnabled: editTarget?.isEnabled ?? true,
  });
  const [iconOpen, setIconOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);

  const handleNameChange = (v: string) => {
    setForm((f) => ({ ...f, name: v, slug: generateSlug(v) }));
  };

  const SelectedIcon = getIconComponent(form.icon);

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
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Plumbing"
              className="w-full text-sm border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Slug (auto-generated)
            </label>
            <div className="flex items-center border border-slate-200 dark:border-white/10 rounded-lg overflow-hidden">
              <span className="px-3 py-2 text-xs text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-neutral-800 border-r border-slate-200 dark:border-white/10 font-mono">
                /category/
              </span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: e.target.value }))
                }
                className="flex-1 text-sm px-3 py-2 bg-white dark:bg-neutral-800 text-slate-700 dark:text-slate-300 font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Description *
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

          {/* Icon + Color row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Icon Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Icon
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIconOpen((v) => !v);
                    setColorOpen(false);
                  }}
                  className="w-full flex items-center gap-2 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 text-slate-700 dark:text-slate-300 text-sm focus:outline-none hover:border-indigo-400 transition"
                >
                  <SelectedIcon className="text-indigo-500 shrink-0" />
                  <span className="flex-1 text-left truncate">{form.icon}</span>
                  <FiChevronDown className="text-slate-400 shrink-0 text-xs" />
                </button>
                <AnimatePresence>
                  {iconOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="absolute z-10 top-full mt-1 w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-white/10 rounded-lg shadow-lg overflow-hidden"
                    >
                      {ICON_OPTIONS.map(({ label, value, Icon: Ic }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            setForm((f) => ({ ...f, icon: value }));
                            setIconOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors ${
                            form.icon === value
                              ? "text-indigo-600 dark:text-indigo-400"
                              : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <Ic className="shrink-0" />
                          <span>{label}</span>
                          {form.icon === value && (
                            <FiCheck className="ml-auto text-indigo-500 text-xs" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Color Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Color Theme
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setColorOpen((v) => !v);
                    setIconOpen(false);
                  }}
                  className="w-full flex items-center gap-2 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 text-slate-700 dark:text-slate-300 text-sm focus:outline-none hover:border-indigo-400 transition"
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-gradient-to-br ${form.color} shrink-0`}
                  />
                  <span className="flex-1 text-left truncate text-xs">
                    {COLOR_OPTIONS.find((c) => c.value === form.color)?.label ??
                      "Custom"}
                  </span>
                  <FiChevronDown className="text-slate-400 shrink-0 text-xs" />
                </button>
                <AnimatePresence>
                  {colorOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="absolute z-10 top-full mt-1 w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-white/10 rounded-lg shadow-lg overflow-hidden max-h-48 overflow-y-auto"
                    >
                      {COLOR_OPTIONS.map(({ label, value }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            setForm((f) => ({ ...f, color: value }));
                            setColorOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors ${
                            form.color === value
                              ? "text-indigo-600 dark:text-indigo-400"
                              : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-gradient-to-br ${value} shrink-0`}
                          />
                          <span>{label}</span>
                          {form.color === value && (
                            <FiCheck className="ml-auto text-indigo-500 text-xs" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-xl border border-slate-100 dark:border-white/5 overflow-hidden">
            <div className={`h-1 bg-gradient-to-r ${form.color}`} />
            <div className="p-3 flex items-center gap-3 bg-slate-50 dark:bg-neutral-800/50">
              <div
                className={`w-9 h-9 rounded-lg bg-gradient-to-br ${form.color} flex items-center justify-center shadow`}
              >
                <SelectedIcon className="text-white text-base" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-white">
                  {form.name || "Category Name"}
                </p>
                <p className="text-xs text-slate-400 font-mono">
                  /{form.slug || "category-slug"}
                </p>
              </div>
            </div>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center justify-between py-2 px-3 bg-slate-50 dark:bg-neutral-800/50 rounded-lg border border-slate-100 dark:border-white/5">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Status
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {form.isEnabled
                  ? "Category is visible to users"
                  : "Category is hidden from users"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, isEnabled: !f.isEnabled }))}
              className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                form.isEnabled
                  ? "bg-emerald-500"
                  : "bg-slate-300 dark:bg-slate-600"
              }`}
            >
              <motion.div
                animate={{ x: form.isEnabled ? 20 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow"
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-slate-100 dark:border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-slate-200 dark:border-white/10 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(form, editTarget?.id)}
            disabled={!form.name.trim() || !form.description.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
          >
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
}: {
  category: Category;
  onClose: () => void;
  onConfirm: () => void;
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
              className="flex-1 py-2 text-sm border border-slate-200 dark:border-white/10 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2 text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors shadow-sm"
            >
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
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  // ── Derived ──
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.slug.includes(q)
    );
  }, [categories, search]);

  const kpis = useMemo(() => {
    const active = categories.filter((c) => c.isEnabled);
    return {
      total: categories.length,
      active: active.length,
      providers: categories.reduce((s, c) => s + c.providersCount, 0),
      bookings: categories.reduce((s, c) => s + c.bookingsCount, 0),
    };
  }, [categories]);

  // ── Handlers ──
  const openAdd = () => {
    setEditTarget(null);
    setShowModal(true);
  };

  const openEdit = (c: Category) => {
    setEditTarget(c);
    setShowModal(true);
  };

  const handleSave = (data: ModalFormState, id?: string) => {
    if (id) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...data,
                lastUpdated: new Date().toISOString().split("T")[0],
              }
            : c
        )
      );
    } else {
      const newCat: Category = {
        id: `cat-${Date.now()}`,
        ...data,
        servicesCount: 0,
        providersCount: 0,
        bookingsCount: 0,
        avgRating: 0,
        monthlyRevenue: 0,
        createdAt: new Date().toISOString().split("T")[0],
        lastUpdated: new Date().toISOString().split("T")[0],
      };
      setCategories((prev) => [newCat, ...prev]);
    }
    setShowModal(false);
    setEditTarget(null);
  };

  const handleToggle = (id: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              isEnabled: !c.isEnabled,
              lastUpdated: new Date().toISOString().split("T")[0],
            }
          : c
      )
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50 dark:bg-neutral-950">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white">
            Category Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage service categories, icons, and visibility across the
            marketplace.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Total Categories"
          value={String(kpis.total)}
          sub={`${kpis.active} active, ${kpis.total - kpis.active} disabled`}
          Icon={FiGrid}
          accent="from-indigo-500 to-violet-500"
          delay={0}
        />
        <KpiCard
          label="Active Categories"
          value={String(kpis.active)}
          sub="Visible to marketplace users"
          Icon={FiTag}
          accent="from-emerald-500 to-teal-500"
          delay={0.06}
        />
        <KpiCard
          label="Total Providers"
          value={kpis.providers.toLocaleString("en-IN")}
          sub="Across all active categories"
          Icon={FiUsers}
          accent="from-blue-500 to-cyan-500"
          delay={0.12}
        />
        <KpiCard
          label="Total Bookings MTD"
          value={formatCount(kpis.bookings)}
          sub="Month-to-date across all categories"
          Icon={FiBookOpen}
          accent="from-amber-500 to-orange-500"
          delay={0.18}
        />
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 dark:border-white/10 rounded-lg bg-white dark:bg-neutral-900 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
        >
          <FiPlus className="text-base" />
          Add Category
        </button>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <FiGrid className="text-4xl text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            No categories found
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Try adjusting your search or add a new category.
          </p>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((cat, i) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                index={i}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onToggle={handleToggle}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <AddEditCategoryModal
            editTarget={editTarget}
            onClose={() => {
              setShowModal(false);
              setEditTarget(null);
            }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirm Dialog */}
      <AnimatePresence>
        {deleteTarget && (
          <DeleteConfirmDialog
            category={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={confirmDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
