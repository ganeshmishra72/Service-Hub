'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiSettings,
  FiZap,
  FiEdit2,
  FiCopy,
  FiTrash2,
  FiPause,
  FiPlay,
  FiX,
  FiSave,
  FiChevronDown,
  FiTrendingUp,
  FiDollarSign,
  FiPercent,
  FiToggleLeft,
  FiToggleRight,
  FiAlertCircle,
  FiCheck,
  FiSliders,
} from 'react-icons/fi';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ServicePricing {
  id: string;
  serviceName: string;
  category: string;
  basePrice: number;
  minPrice: number;
  maxPrice: number;
  platformFeePercent: number;
  platformFeeFixed: number;
  providerPayoutPercent: number;
  customerPrice: number;
  surgeEnabled: boolean;
  surgeMultiplier: number;
  surgeActiveNow: boolean;
  peakHours: string;
  status: 'active' | 'draft' | 'paused';
  lastUpdated: string;
}

interface GlobalConfig {
  defaultPlatformFee: number;
  minProviderPayout: number;
  gstRate: number;
  cancellationFee: number;
}

interface SurgeConfig {
  globalSurgeEnabled: boolean;
  weekendMultiplier: number;
  festivalMultiplier: number;
  weatherMultiplier: number;
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────

const initialServices: ServicePricing[] = [
  {
    id: 'SVC001',
    serviceName: 'AC Deep Service',
    category: 'AC & Appliances',
    basePrice: 1499,
    minPrice: 999,
    maxPrice: 2500,
    platformFeePercent: 12,
    platformFeeFixed: 0,
    providerPayoutPercent: 88,
    customerPrice: 1499,
    surgeEnabled: true,
    surgeMultiplier: 1.2,
    surgeActiveNow: true,
    peakHours: '2 PM – 8 PM',
    status: 'active',
    lastUpdated: '2026-10-05',
  },
  {
    id: 'SVC002',
    serviceName: 'Bathroom Diverter Repair',
    category: 'Plumbing',
    basePrice: 2199,
    minPrice: 1500,
    maxPrice: 3500,
    platformFeePercent: 12,
    platformFeeFixed: 0,
    providerPayoutPercent: 88,
    customerPrice: 2199,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-10-03',
  },
  {
    id: 'SVC003',
    serviceName: 'MCB Tripping Fix',
    category: 'Electrician',
    basePrice: 899,
    minPrice: 599,
    maxPrice: 1500,
    platformFeePercent: 10,
    platformFeeFixed: 0,
    providerPayoutPercent: 90,
    customerPrice: 899,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-09-28',
  },
  {
    id: 'SVC004',
    serviceName: '3BHK Deep Cleaning',
    category: 'Cleaning',
    basePrice: 3499,
    minPrice: 2500,
    maxPrice: 5000,
    platformFeePercent: 12,
    platformFeeFixed: 0,
    providerPayoutPercent: 88,
    customerPrice: 3499,
    surgeEnabled: true,
    surgeMultiplier: 1.3,
    surgeActiveNow: false,
    peakHours: 'Weekends',
    status: 'active',
    lastUpdated: '2026-10-01',
  },
  {
    id: 'SVC005',
    serviceName: 'RO Filter Change',
    category: 'AC & Appliances',
    basePrice: 950,
    minPrice: 699,
    maxPrice: 1600,
    platformFeePercent: 10,
    platformFeeFixed: 0,
    providerPayoutPercent: 90,
    customerPrice: 950,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-09-30',
  },
  {
    id: 'SVC006',
    serviceName: 'Sofa Deep Clean',
    category: 'Cleaning',
    basePrice: 1200,
    minPrice: 800,
    maxPrice: 2000,
    platformFeePercent: 12,
    platformFeeFixed: 0,
    providerPayoutPercent: 88,
    customerPrice: 1200,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'draft',
    lastUpdated: '2026-10-06',
  },
  {
    id: 'SVC007',
    serviceName: 'Pest Control (2BHK)',
    category: 'Pest Control',
    basePrice: 1450,
    minPrice: 999,
    maxPrice: 2500,
    platformFeePercent: 11,
    platformFeeFixed: 0,
    providerPayoutPercent: 89,
    customerPrice: 1450,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-09-25',
  },
  {
    id: 'SVC008',
    serviceName: 'Fan Installation',
    category: 'Electrician',
    basePrice: 299,
    minPrice: 199,
    maxPrice: 599,
    platformFeePercent: 10,
    platformFeeFixed: 0,
    providerPayoutPercent: 90,
    customerPrice: 299,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-09-20',
  },
  {
    id: 'SVC009',
    serviceName: 'Carpenter – Wardrobe',
    category: 'Carpenter',
    basePrice: 4500,
    minPrice: 3000,
    maxPrice: 8000,
    platformFeePercent: 12,
    platformFeeFixed: 0,
    providerPayoutPercent: 88,
    customerPrice: 4500,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-10-02',
  },
  {
    id: 'SVC010',
    serviceName: 'Painting – 2BHK',
    category: 'Painting',
    basePrice: 18000,
    minPrice: 12000,
    maxPrice: 28000,
    platformFeePercent: 10,
    platformFeeFixed: 0,
    providerPayoutPercent: 90,
    customerPrice: 18000,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-09-18',
  },
  {
    id: 'SVC011',
    serviceName: 'Refrigerator Repair',
    category: 'AC & Appliances',
    basePrice: 799,
    minPrice: 499,
    maxPrice: 1500,
    platformFeePercent: 11,
    platformFeeFixed: 0,
    providerPayoutPercent: 89,
    customerPrice: 799,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'paused',
    lastUpdated: '2026-09-10',
  },
  {
    id: 'SVC012',
    serviceName: 'Gas Stove Repair',
    category: 'Plumbing',
    basePrice: 450,
    minPrice: 299,
    maxPrice: 899,
    platformFeePercent: 10,
    platformFeeFixed: 0,
    providerPayoutPercent: 90,
    customerPrice: 450,
    surgeEnabled: false,
    surgeMultiplier: 1.0,
    surgeActiveNow: false,
    peakHours: '—',
    status: 'active',
    lastUpdated: '2026-09-22',
  },
];

const CATEGORIES = ['All', 'AC & Appliances', 'Plumbing', 'Electrician', 'Cleaning', 'Pest Control', 'Carpenter', 'Painting'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const statusColors: Record<ServicePricing['status'], string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  draft: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  paused: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
};

// ─── Edit Pricing Modal ───────────────────────────────────────────────────────

interface EditModalProps {
  service: ServicePricing;
  onClose: () => void;
  onSave: (updated: ServicePricing) => void;
}

function EditPricingModal({ service, onClose, onSave }: EditModalProps) {
  const [form, setForm] = useState<ServicePricing>({ ...service });

  const platformTake = Math.round((form.basePrice * form.platformFeePercent) / 100);
  const providerGet = form.basePrice - platformTake;

  const set = <K extends keyof ServicePricing>(key: K, val: ServicePricing[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">{form.serviceName}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Edit pricing &amp; commission</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors">
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Price Range */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <FiDollarSign className="w-3.5 h-3.5" /> Price Configuration
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {([['Base Price', 'basePrice'], ['Min Quote', 'minPrice'], ['Max Quote', 'maxPrice']] as [string, keyof ServicePricing][]).map(
                ([label, key]) => (
                  <div key={key}>
                    <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{label}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                      <input
                        type="number"
                        value={form[key] as number}
                        onChange={(e) => set(key, Number(e.target.value))}
                        className="w-full pl-7 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                )
              )}
            </div>
          </section>

          {/* Platform Commission */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <FiPercent className="w-3.5 h-3.5" /> Platform Commission
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700 dark:text-slate-300">Platform Fee: <span className="font-semibold text-indigo-600 dark:text-indigo-400">{form.platformFeePercent}%</span></span>
                <span className="text-sm text-slate-700 dark:text-slate-300">Provider Payout: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{100 - form.platformFeePercent}%</span></span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={0.5}
                value={form.platformFeePercent}
                onChange={(e) => set('platformFeePercent', Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex gap-1">
                {[0, 5, 10, 15, 20, 25, 30].map((v) => (
                  <span key={v} className="text-[10px] text-slate-400 flex-1 text-center">{v}%</span>
                ))}
              </div>
            </div>
          </section>

          {/* Surge Pricing */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <FiZap className="w-3.5 h-3.5" /> Surge Pricing
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-700 dark:text-slate-300">Enable Surge Pricing</span>
                <button
                  onClick={() => set('surgeEnabled', !form.surgeEnabled)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${form.surgeEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${form.surgeEnabled ? 'translate-x-4' : 'translate-x-1'}`} />
                </button>
              </div>
              {form.surgeEnabled && (
                <div className="space-y-3 pl-1">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Surge Multiplier</span>
                      <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">{form.surgeMultiplier.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min={1.0}
                      max={2.5}
                      step={0.1}
                      value={form.surgeMultiplier}
                      onChange={(e) => set('surgeMultiplier', Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Peak Hours</label>
                    <input
                      type="text"
                      value={form.peakHours}
                      onChange={(e) => set('peakHours', e.target.value)}
                      placeholder="e.g. 6 PM – 9 PM"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Status */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <FiSliders className="w-3.5 h-3.5" /> Status
            </h3>
            <div className="flex gap-2">
              {(['active', 'draft', 'paused'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => set('status', s)}
                  className={`flex-1 py-2 text-sm rounded-lg border transition-all capitalize ${
                    form.status === s
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium'
                      : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </section>

          {/* Live Preview */}
          <section className="rounded-xl bg-gradient-to-br from-indigo-50 to-slate-50 dark:from-indigo-950/40 dark:to-slate-800 border border-indigo-100 dark:border-indigo-900/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-2">
              <FiTrendingUp className="w-3.5 h-3.5" /> Revenue Preview
            </h3>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex-1 text-center p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Customer pays</p>
                <p className="font-bold text-slate-900 dark:text-white">{fmt(form.basePrice)}</p>
              </div>
              <FiChevronDown className="w-4 h-4 text-slate-400 rotate-[-90deg] shrink-0" />
              <div className="flex-1 text-center p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 shadow-sm">
                <p className="text-xs text-indigo-600 dark:text-indigo-400 mb-1">Platform takes</p>
                <p className="font-bold text-indigo-700 dark:text-indigo-300">{fmt(platformTake)}</p>
                <p className="text-[10px] text-indigo-500 dark:text-indigo-400">{form.platformFeePercent}%</p>
              </div>
              <FiChevronDown className="w-4 h-4 text-slate-400 rotate-[-90deg] shrink-0" />
              <div className="flex-1 text-center p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 shadow-sm">
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-1">Provider gets</p>
                <p className="font-bold text-emerald-700 dark:text-emerald-300">{fmt(providerGet)}</p>
                <p className="text-[10px] text-emerald-500 dark:text-emerald-400">{100 - form.platformFeePercent}%</p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave({ ...form, providerPayoutPercent: 100 - form.platformFeePercent, customerPrice: form.basePrice, lastUpdated: new Date().toISOString().split('T')[0] })}
            className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors flex items-center gap-2"
          >
            <FiSave className="w-3.5 h-3.5" /> Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Inline Row Edit ──────────────────────────────────────────────────────────

interface InlineRowProps {
  svc: ServicePricing;
  onSave: (s: ServicePricing) => void;
  onCancel: () => void;
}

function InlineEditRow({ svc, onSave, onCancel }: InlineRowProps) {
  const [form, setForm] = useState(svc);
  const set = <K extends keyof ServicePricing>(k: K, v: ServicePricing[K]) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <tr className="bg-indigo-50/60 dark:bg-indigo-950/30 border-l-2 border-l-indigo-500">
      <td className="px-4 py-2">
        <input value={form.serviceName} onChange={(e) => set('serviceName', e.target.value)}
          className="w-full text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-indigo-400" />
      </td>
      <td className="px-4 py-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">{form.category}</span>
      </td>
      {(['basePrice', 'minPrice', 'maxPrice'] as const).map((k) => (
        <td key={k} className="px-4 py-2">
          <div className="relative w-24">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
            <input type="number" value={form[k] as number} onChange={(e) => set(k, Number(e.target.value))}
              className="w-full pl-5 pr-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-indigo-400" />
          </div>
        </td>
      ))}
      <td className="px-4 py-2">
        <div className="flex items-center gap-1">
          <input type="number" value={form.platformFeePercent} onChange={(e) => set('platformFeePercent', Number(e.target.value))} min={0} max={30}
            className="w-14 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-indigo-400" />
          <span className="text-xs text-slate-400">%</span>
        </div>
      </td>
      <td className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400">{100 - form.platformFeePercent}%</td>
      <td className="px-4 py-2">
        <button onClick={() => set('surgeEnabled', !form.surgeEnabled)}
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${form.surgeEnabled ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}`}>
          {form.surgeEnabled ? `${form.surgeMultiplier}x` : 'Off'}
        </button>
      </td>
      <td className="px-4 py-2">
        <select value={form.status} onChange={(e) => set('status', e.target.value as ServicePricing['status'])}
          className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-indigo-400">
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="paused">Paused</option>
        </select>
      </td>
      <td className="px-4 py-2">
        <div className="flex items-center gap-1">
          <button onClick={() => onSave({ ...form, providerPayoutPercent: 100 - form.platformFeePercent, customerPrice: form.basePrice, lastUpdated: new Date().toISOString().split('T')[0] })}
            className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 transition-colors">
            <FiCheck className="w-3 h-3" />
          </button>
          <button onClick={onCancel}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <FiX className="w-3 h-3" />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PricingManagement() {
  const [services, setServices] = useState<ServicePricing[]>(initialServices);
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig>({
    defaultPlatformFee: 12,
    minProviderPayout: 250,
    gstRate: 18,
    cancellationFee: 99,
  });
  const [surgeConfig, setSurgeConfig] = useState<SurgeConfig>({
    globalSurgeEnabled: true,
    weekendMultiplier: 1.2,
    festivalMultiplier: 1.5,
    weatherMultiplier: 1.3,
  });

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [surgeFilter, setSurgeFilter] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [modalService, setModalService] = useState<ServicePricing | null>(null);
  const [globalSaved, setGlobalSaved] = useState(false);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (surgeFilter && !s.surgeEnabled) return false;
      return true;
    });
  }, [services, categoryFilter, statusFilter, surgeFilter]);

  const handleSaveRow = (updated: ServicePricing) => {
    setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setEditingRowId(null);
  };

  const handleSaveModal = (updated: ServicePricing) => {
    setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setModalService(null);
  };

  const handleDuplicate = (svc: ServicePricing) => {
    const copy: ServicePricing = { ...svc, id: `SVC${Date.now()}`, serviceName: `${svc.serviceName} (Copy)`, status: 'draft' };
    setServices((prev) => [...prev, copy]);
  };

  const handleToggleStatus = (id: string) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: s.status === 'active' ? 'paused' : 'active', lastUpdated: new Date().toISOString().split('T')[0] }
          : s
      )
    );
  };

  const handleDelete = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSaveGlobal = () => {
    setGlobalSaved(true);
    setTimeout(() => setGlobalSaved(false), 2000);
  };

  const previewBooking = 1000;
  const previewPlatform = Math.round((previewBooking * globalConfig.defaultPlatformFee) / 100);
  const previewProvider = previewBooking - previewPlatform;

  const surgeActiveServices = services.filter((s) => s.surgeActiveNow);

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
            Configure service pricing, platform commissions, and surge rules
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {services.filter((s) => s.status === 'active').length} active services
        </div>
      </div>

      {/* ── Top Cards Row ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* Global Commission Config */}
        <div className="col-span-12 lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/40">
              <FiSettings className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">Global Commission Config</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            {[
              { label: 'Default Platform Fee', key: 'defaultPlatformFee' as keyof GlobalConfig, suffix: '%', note: 'Applied to all services by default' },
              { label: 'Min Provider Payout', key: 'minProviderPayout' as keyof GlobalConfig, prefix: '₹', suffix: '/job', note: 'Guaranteed minimum per job' },
              { label: 'GST Rate', key: 'gstRate' as keyof GlobalConfig, suffix: '%', note: 'Inclusive in customer price' },
              { label: 'Late Cancellation Fee', key: 'cancellationFee' as keyof GlobalConfig, prefix: '₹', note: 'Charged on cancellations < 2h' },
            ].map(({ label, key, suffix, prefix, note }) => (
              <div key={key} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">{label}</label>
                <div className="flex items-center gap-1">
                  {prefix && <span className="text-sm text-slate-500 dark:text-slate-400">{prefix}</span>}
                  <input
                    type="number"
                    value={globalConfig[key]}
                    onChange={(e) => setGlobalConfig((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                    className="w-20 text-sm font-semibold text-slate-900 dark:text-white bg-transparent border-b border-dashed border-slate-300 dark:border-slate-600 focus:border-indigo-500 outline-none py-0.5"
                  />
                  {suffix && <span className="text-sm text-slate-500 dark:text-slate-400">{suffix}</span>}
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{note}</p>
              </div>
            ))}
          </div>

          {/* Preview + Save */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-2 rounded-lg border border-indigo-100 dark:border-indigo-800">
              <FiAlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>For <strong>₹1,000</strong> booking → Platform: <strong>₹{previewPlatform}</strong> · Provider: <strong>₹{previewProvider}</strong></span>
            </div>
            <button
              onClick={handleSaveGlobal}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                globalSaved
                  ? 'bg-emerald-500 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {globalSaved ? <FiCheck className="w-3.5 h-3.5" /> : <FiSave className="w-3.5 h-3.5" />}
              {globalSaved ? 'Saved!' : 'Save Global Config'}
            </button>
          </div>
        </div>

        {/* Surge Pricing Engine */}
        <div className="col-span-12 lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40">
                <FiZap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-white">Surge Pricing Engine</h2>
            </div>
            <button
              onClick={() => setSurgeConfig((p) => ({ ...p, globalSurgeEnabled: !p.globalSurgeEnabled }))}
              className="flex items-center gap-1.5 text-xs font-medium"
            >
              {surgeConfig.globalSurgeEnabled ? (
                <><FiToggleRight className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /><span className="text-indigo-600 dark:text-indigo-400">On</span></>
              ) : (
                <><FiToggleLeft className="w-5 h-5 text-slate-400" /><span className="text-slate-400">Off</span></>
              )}
            </button>
          </div>

          <div className="space-y-3 mb-4">
            {[
              { label: 'Weekend Surge', key: 'weekendMultiplier' as keyof SurgeConfig, color: 'text-amber-600 dark:text-amber-400' },
              { label: 'Festival Surge', key: 'festivalMultiplier' as keyof SurgeConfig, color: 'text-orange-600 dark:text-orange-400' },
              { label: 'Rain / Bad Weather', key: 'weatherMultiplier' as keyof SurgeConfig, color: 'text-blue-600 dark:text-blue-400' },
            ].map(({ label, key, color }) => (
              <div key={key} className="flex items-center gap-3">
                <span className="text-xs text-slate-600 dark:text-slate-400 w-36 shrink-0">{label}</span>
                <input
                  type="range"
                  min={1.0}
                  max={2.5}
                  step={0.1}
                  value={surgeConfig[key] as number}
                  onChange={(e) => setSurgeConfig((p) => ({ ...p, [key]: Number(e.target.value) }))}
                  disabled={!surgeConfig.globalSurgeEnabled}
                  className="flex-1 accent-amber-500 disabled:opacity-40"
                />
                <span className={`text-xs font-semibold w-10 text-right ${color}`}>
                  {(surgeConfig[key] as number).toFixed(1)}x
                </span>
              </div>
            ))}
          </div>

          {/* Active surge services */}
          <div className="mt-3">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Services with surge active now</p>
            {surgeActiveServices.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No active surges at this time</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {surgeActiveServices.map((s) => (
                  <span key={s.id} className="flex items-center gap-1.5 text-xs bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2 py-1 rounded-full">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
                    </span>
                    {s.serviceName} · {s.surgeMultiplier}x
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500 dark:text-slate-400">Category</label>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="appearance-none text-sm pl-3 pr-7 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none cursor-pointer"
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500 dark:text-slate-400">Status</label>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none text-sm pl-3 pr-7 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none cursor-pointer"
            >
              {['All', 'active', 'draft', 'paused'].map((s) => <option key={s} className="capitalize">{s}</option>)}
            </select>
            <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <button
          onClick={() => setSurgeFilter((p) => !p)}
          className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border transition-colors ${
            surgeFilter
              ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400'
              : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
          }`}
        >
          <FiZap className="w-3.5 h-3.5" />
          Surge Only
        </button>
        <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">{filtered.length} services</span>
      </div>

      {/* ── Services Pricing Table ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                {['Service', 'Category', 'Base', 'Min', 'Max', 'Platform Fee', 'Payout', 'Surge', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <AnimatePresence>
                {filtered.map((svc) =>
                  editingRowId === svc.id ? (
                    <InlineEditRow
                      key={svc.id}
                      svc={svc}
                      onSave={handleSaveRow}
                      onCancel={() => setEditingRowId(null)}
                    />
                  ) : (
                    <motion.tr
                      key={svc.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      {/* Service */}
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-800 dark:text-slate-200 text-xs whitespace-nowrap">{svc.serviceName}</span>
                      </td>
                      {/* Category */}
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{svc.category}</span>
                      </td>
                      {/* Base */}
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{fmt(svc.basePrice)}</span>
                      </td>
                      {/* Min */}
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{fmt(svc.minPrice)}</span>
                      </td>
                      {/* Max */}
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{fmt(svc.maxPrice)}</span>
                      </td>
                      {/* Platform Fee */}
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs font-medium bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                          <FiPercent className="w-3 h-3" />{svc.platformFeePercent}%
                        </span>
                      </td>
                      {/* Payout */}
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{svc.providerPayoutPercent}%</span>
                      </td>
                      {/* Surge */}
                      <td className="px-4 py-3">
                        {svc.surgeEnabled ? (
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${svc.surgeActiveNow ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                            {svc.surgeActiveNow && (
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
                              </span>
                            )}
                            {svc.surgeMultiplier.toFixed(1)}x
                          </span>
                        ) : (
                          <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                      {/* Status */}
                      <td className="px-4 py-3">
                        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusColors[svc.status]}`}>
                          {svc.status}
                        </span>
                      </td>
                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setModalService(svc)}
                            title="Edit"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-400 transition-colors"
                          >
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(svc)}
                            title="Duplicate"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 dark:hover:text-slate-300 transition-colors"
                          >
                            <FiCopy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(svc.id)}
                            title={svc.status === 'active' ? 'Pause' : 'Activate'}
                            className={`p-1.5 rounded-lg transition-colors ${
                              svc.status === 'active'
                                ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 dark:hover:text-amber-400'
                                : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-400'
                            }`}
                          >
                            {svc.status === 'active' ? <FiPause className="w-3.5 h-3.5" /> : <FiPlay className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDelete(svc.id)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 dark:hover:text-red-400 transition-colors"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  )
                )}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-slate-400 dark:text-slate-500">
                    No services match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {modalService && (
          <EditPricingModal
            service={modalService}
            onClose={() => setModalService(null)}
            onSave={handleSaveModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
