'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useQueries } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  FiEdit2,
  FiX,
  FiSave,
  FiDollarSign,
  FiSliders,
  FiAlertCircle,
  FiCheck,
} from 'react-icons/fi';
import { useServices } from '@/hooks/ServiceHook';
import { useCategories } from '@/hooks/CategoryHook';
import { getServicePricing, type PriceUnit } from '@/service/AdminService';
import { useSaveServicePricing } from '@/hooks/AdminHooks';
import type { ServiceResponse } from '@/types/service';

const PRICE_UNITS: PriceUnit[] = ['FIXED', 'HOURLY', 'PER_UNIT', 'INSPECTION_BASED'];

interface PricingForm {
  minPrice: string;
  maxPrice: string;
  priceUnit: PriceUnit;
  isActive: boolean;
}

function errorMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string } } };
  return e?.response?.data?.message || fallback;
}

export default function PricingManagement() {
  const servicesQuery = useServices();
  const categoriesQuery = useCategories();
  const saveMutation = useSaveServicePricing();

  const services = useMemo<ServiceResponse[]>(
    () => (Array.isArray(servicesQuery.data) ? servicesQuery.data : []),
    [servicesQuery.data]
  );
  const categories = useMemo(
    () => (Array.isArray(categoriesQuery.data) ? categoriesQuery.data : []),
    [categoriesQuery.data]
  );

  // Real pricing overrides, one query per service. A 404 simply means "no
  // pricing configured yet" and renders as empty (never an error state).
  const pricingQueries = useQueries({
    queries: services.map((s) => ({
      queryKey: ['admin', 'pricing', s.id],
      queryFn: () => getServicePricing(s.id),
      retry: false as const,
      staleTime: 60_000,
    })),
  });
  const pricingByServiceId = useMemo(() => {
    const map = new Map<string, (typeof pricingQueries)[number]['data']>();
    services.forEach((s, i) => {
      const data = pricingQueries[i]?.data;
      if (data) map.set(s.id, data);
    });
    return map;
  }, [services, pricingQueries]);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editingService, setEditingService] = useState<ServiceResponse | null>(null);
  const [form, setForm] = useState<PricingForm>({ minPrice: '', maxPrice: '', priceUnit: 'FIXED', isActive: true });
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (categoryFilter !== 'All' && s.categoryName !== categoryFilter) return false;
      if (statusFilter !== 'All') {
        const active = statusFilter === 'Active';
        if (!!s.isActive !== active) return false;
      }
      const q = search.trim().toLowerCase();
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [services, categoryFilter, statusFilter, search]);

  const openEditor = (svc: ServiceResponse) => {
    const existing = pricingByServiceId.get(svc.id);
    setEditingService(svc);
    setForm({
      minPrice: existing ? String(existing.minPrice) : '',
      maxPrice: existing ? String(existing.maxPrice) : '',
      priceUnit: existing?.priceUnit ?? 'FIXED',
      isActive: existing?.isActive ?? true,
    });
    setFormError(null);
  };

  const handleSave = () => {
    if (!editingService) return;
    const minPrice = Number(form.minPrice);
    const maxPrice = Number(form.maxPrice);
    if (!Number.isFinite(minPrice) || minPrice < 0) {
      setFormError('Min price must be a number >= 0.');
      return;
    }
    if (!Number.isFinite(maxPrice) || maxPrice < 0) {
      setFormError('Max price must be a number >= 0.');
      return;
    }
    if (maxPrice < minPrice) {
      setFormError('Max price must be >= min price.');
      return;
    }
    setFormError(null);
    saveMutation.mutate(
      {
        serviceId: editingService.id,
        request: { minPrice, maxPrice, priceUnit: form.priceUnit, isActive: form.isActive },
        exists: pricingByServiceId.has(editingService.id),
      },
      {
        onSuccess: () => {
          toast.success('Pricing saved');
          setEditingService(null);
        },
        onError: (e) => setFormError(errorMessage(e, 'Could not save pricing.')),
      }
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <FiSliders className="w-5 h-5 text-indigo-600" />
            Pricing &amp; Commission Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Configure per-service price ranges. Amounts are estimates shown to customers.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {services.filter((s) => s.isActive).length} active services
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
        <p className="font-bold flex items-center gap-1.5"><FiAlertCircle className="w-3.5 h-3.5" /> Limited pricing backend</p>
        <p className="mt-1">
          The backend stores a min/max price range, unit, and active flag per service only.
          Platform commissions, surge rules, payouts, and global config are not supported and
          are intentionally not shown here.
        </p>
      </div>

      {servicesQuery.isLoading && (
        <div className="space-y-2" aria-label="Loading services">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      )}

      {servicesQuery.isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-950/20 dark:text-rose-300">
          <p className="font-bold">Could not load services.</p>
          <button onClick={() => servicesQuery.refetch()} className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white">
            Try again
          </button>
        </div>
      )}

      {!servicesQuery.isLoading && !servicesQuery.isError && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Pricing Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Base Price</th>
                  <th className="px-4 py-3 text-right">Min</th>
                  <th className="px-4 py-3 text-right">Max</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Pricing Active</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                      No services match these filters.
                    </td>
                  </tr>
                )}
                {filtered.map((s) => {
                  const pricing = pricingByServiceId.get(s.id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{s.name}</td>
                      <td className="px-4 py-3 text-slate-500">{s.categoryName || '—'}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold">₹{s.basePrice}</td>
                      <td className="px-4 py-3 text-right font-mono">{pricing ? `₹${pricing.minPrice}` : '—'}</td>
                      <td className="px-4 py-3 text-right font-mono">{pricing ? `₹${pricing.maxPrice}` : '—'}</td>
                      <td className="px-4 py-3">{pricing?.priceUnit ?? '—'}</td>
                      <td className="px-4 py-3">
                        {pricing ? (
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pricing.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-700'}`}>
                            {pricing.isActive ? 'Active' : 'Inactive'}
                          </span>
                        ) : (
                          <span className="text-slate-400">Not set</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => openEditor(s)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300"
                        >
                          <FiEdit2 className="w-3 h-3" /> {pricing ? 'Edit' : 'Set pricing'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Editor Modal */}
      <AnimatePresence>
        {editingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiDollarSign className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Pricing: {editingService.name}
                  </h3>
                </div>
                <button onClick={() => setEditingService(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs text-slate-500">
                    Min price (₹)
                    <input
                      type="number"
                      min={0}
                      value={form.minPrice}
                      onChange={(e) => setForm((f) => ({ ...f, minPrice: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </label>
                  <label className="text-xs text-slate-500">
                    Max price (₹)
                    <input
                      type="number"
                      min={0}
                      value={form.maxPrice}
                      onChange={(e) => setForm((f) => ({ ...f, maxPrice: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </label>
                </div>
                <label className="block text-xs text-slate-500">
                  Price unit
                  <select
                    value={form.priceUnit}
                    onChange={(e) => setForm((f) => ({ ...f, priceUnit: e.target.value as PriceUnit }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {PRICE_UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  Pricing active
                </label>
                {formError && (
                  <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                    {formError}
                  </p>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 text-sm rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  className="px-4 py-2 text-sm rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60 flex items-center gap-2"
                >
                  {saveMutation.isPending ? <FiCheck className="w-3.5 h-3.5" /> : <FiSave className="w-3.5 h-3.5" />}
                  {saveMutation.isPending ? 'Saving...' : 'Save pricing'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
