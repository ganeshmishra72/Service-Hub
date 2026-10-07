// app/admin/settings/page.tsx
"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/Admin/Layout/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiCheckCircle, FiLock, FiPercent, FiSave, FiSettings, FiShield } from "react-icons/fi";

export default function AdminSettingsPage() {
  const [takeRate, setTakeRate] = useState("12.0");
  const [autoDispatchRadius, setAutoDispatchRadius] = useState("8");
  const [instantPayoutMaxLimit, setInstantPayoutMaxLimit] = useState("5000");
  const [require2FAAllAdmins, setRequire2FAAllAdmins] = useState(true);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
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
          </div>
        </div>

        {savedMsg && (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-600 p-4 text-xs font-semibold text-white shadow-lg">
            ✓ System configurations successfully updated across all server clusters!
          </div>
        )}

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
                  Maximum Auto-Dispatch Radius (km)
                </label>
                <input
                  type="text"
                  value={autoDispatchRadius}
                  onChange={(e) => setAutoDispatchRadius(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-neutral-300">
                  Mandatory Two-Factor Auth for Admins
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={require2FAAllAdmins}
                    onChange={(e) => setRequire2FAAllAdmins(e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  <span>Enforce 2FA via SMS/Authenticator for all employee roles</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button type="submit" className="h-10 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md hover:bg-indigo-700">
                <FiSave className="mr-2 h-4 w-4" />
                Save System Parameters
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </AdminLayout>
  );
}
