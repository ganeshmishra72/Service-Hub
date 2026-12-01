// app/admin/settings/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiSave } from "react-icons/fi";
import toast from "react-hot-toast";
import { useSystemSettings, useUpdateSystemSettings } from "@/hooks/SettingsHooks";

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useSystemSettings();
  const updateMutation = useUpdateSystemSettings();

  const [takeRate, setTakeRate] = useState("12.0");
  const [autoDispatchRadius, setAutoDispatchRadius] = useState("8");
  const [instantPayoutMaxLimit, setInstantPayoutMaxLimit] = useState("5000");
  const [require2FAAllAdmins, setRequire2FAAllAdmins] = useState(true);

  useEffect(() => {
    if (settings) {
      if (settings.takeRate) setTakeRate(settings.takeRate);
      if (settings.autoDispatchRadius) setAutoDispatchRadius(settings.autoDispatchRadius);
      if (settings.instantPayoutMaxLimit) setInstantPayoutMaxLimit(settings.instantPayoutMaxLimit);
      if (settings.require2FAAllAdmins) setRequire2FAAllAdmins(settings.require2FAAllAdmins === "true");
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync({
        takeRate,
        autoDispatchRadius,
        instantPayoutMaxLimit,
        require2FAAllAdmins: String(require2FAAllAdmins),
      });
      toast.success("System settings updated successfully!");
    } catch {
      toast.error("Failed to update system settings.");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                Platform Configuration
              </Badge>
              <span className="text-xs text-slate-500">Global System Parameters</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              System Settings & Marketplace Rules
            </h1>
            <p className="text-xs text-slate-500">Configure marketplace commission rates, matching radiuses, and payout rules.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <Card className="p-6 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-white/5">
              Financial & Commission Rules
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                  Platform Commission / Take Rate (%)
                </label>
                <input
                  type="text"
                  value={takeRate}
                  onChange={(e) => setTakeRate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
                <p className="mt-1 text-[10px] text-slate-400">Charged on base labor fare</p>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                  Instant Payout Daily Limit per Partner (INR)
                </label>
                <input
                  type="text"
                  value={instantPayoutMaxLimit}
                  onChange={(e) => setInstantPayoutMaxLimit(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6 border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-neutral-900/80">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-white/5">
              Dispatch & Matching Engine
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                  Auto-Dispatch Search Radius (km)
                </label>
                <input
                  type="text"
                  value={autoDispatchRadius}
                  onChange={(e) => setAutoDispatchRadius(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              <div className="flex items-center gap-3 pt-5">
                <input
                  type="checkbox"
                  id="twofa"
                  checked={require2FAAllAdmins}
                  onChange={(e) => setRequire2FAAllAdmins(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="twofa" className="font-semibold text-slate-700 dark:text-neutral-300">
                  Enforce Multi-Factor Authentication (MFA) for Admins
                </label>
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isLoading || updateMutation.isPending}
              className="h-10 rounded-xl bg-indigo-600 px-6 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <FiSave className="mr-2 h-4 w-4" />
              {updateMutation.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
