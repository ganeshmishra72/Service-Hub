// components/Provider/Settings/ProviderSettings.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "next-themes";
import toast from "react-hot-toast";
import { useMyProviderProfile, useUpdateProviderProfile, useUpdateAvailability } from "@/hooks/ProviderHooks";
import {
  FiAlertCircle,
  FiBell,
  FiBriefcase,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiGlobe,
  FiKey,
  FiLock,
  FiLogOut,
  FiMapPin,
  FiMoon,
  FiPhone,
  FiSave,
  FiShield,
  FiSmartphone,
  FiSun,
  FiTrash2,
  FiUser,
  FiVolume2,
  FiZap,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProviderLayout from "../Layout";
import LogoutConfirmationDialog from "../Auth/LogoutConfirmationDialog";
import { StateDemoSwitcher, type DemoStateMode, LoadingState, SkeletonList, ErrorState, SuccessState } from "../Common/StateViews";

type SettingsSection =
  | "account"
  | "notifications"
  | "privacy"
  | "security"
  | "payments"
  | "availability"
  | "theme"
  | "language";

interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English (US/IN)" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
];

// Reusable Switch Toggle Component with accessible role & labels
function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  label,
  id,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  label?: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label || "Toggle setting"}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-none cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-neutral-700"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function ProviderSettings() {
  const { theme, setTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<SettingsSection>("account");
  const [demoMode, setDemoMode] = useState<DemoStateMode>("content");
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // 1. Account Settings State
  const [accountForm, setAccountForm] = useState({
    name: "Rahul Sharma",
    phone: "+91 98230 19482",
    email: "rahul.sharma@gmail.com",
    city: "Pune, Maharashtra",
    primarySkill: "AC & Plumbing Specialist",
    experienceYears: "8",
    serviceRadiusKm: 15,
    aadhaarNumber: "•••• •••• 9104",
    aadhaarVerified: true,
  });

  // 2. Notification Settings State
  const [notifications, setNotifications] = useState({
    pushJobs: true,
    highValueAlerts: true,
    audioLouder: true,
    smsAlerts: true,
    emailWeeklyDigest: false,
    customerChatAlerts: true,
    quietHours: false,
    soundTone: "Loud Chime (Partner Standard)",
  });

  // 3. Privacy Settings State
  const [privacy, setPrivacy] = useState({
    shareLocationOffline: false,
    profileVisibleNearby: true,
    maskPhoneNumber: true,
    showExperienceBadge: true,
    shareMetricsInReviews: true,
    allowAnalytics: true,
  });

  // 4. Security Settings State
  const [security, setSecurity] = useState({
    twoFactorAuth: true,
    biometricLogin: true,
    currentPass: "",
    newPass: "",
    confirmPass: "",
  });

  // 5. Payment Settings State
  const [payments, setPayments] = useState({
    payoutMethod: "bank",
    bankName: "HDFC Bank Ltd",
    accountNumber: "•••• •••• •••• 4912",
    ifscCode: "HDFC0001824",
    upiId: "rahul.sharma@okhdfcbank",
    instantPayoutEnabled: true,
    autoSweepSchedule: "Daily at 7:30 PM",
    gstin: "27AAACR1234F1Z5",
    panNumber: "ABCDE1234F",
  });

  // 6. Availability Settings State
  const [availability, setAvailability] = useState({
    autoAcceptRadius3Km: true,
    instantRequestMode: true,
    vacationMode: false,
    maxJobsPerDay: 6,
    workDays: {
      mon: true,
      tue: true,
      wed: true,
      thu: true,
      fri: true,
      sat: true,
      sun: false,
    },
    dailyStartTime: "08:00",
    dailyEndTime: "20:00",
  });

  // 7. Language State
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  // Backend Profile & Availability Synchronization
  const profileQuery = useMyProviderProfile();
  const updateProfileMutation = useUpdateProviderProfile();
  const updateAvailabilityMutation = useUpdateAvailability();

  useEffect(() => {
    if (profileQuery.data) {
      const p = profileQuery.data;
      setAccountForm((prev) => ({
        ...prev,
        name: `${p.firstName || ""} ${p.lastName || ""}`.trim() || prev.name,
        phone: p.phone || prev.phone,
        primarySkill: p.bio || prev.primarySkill,
        aadhaarVerified: p.verificationStatus === "VERIFIED",
      }));
      setAvailability((prev) => ({
        ...prev,
        vacationMode: !p.availability,
      }));
    }
  }, [profileQuery.data]);

  const handleTriggerSave = async (sectionName: string) => {
    if (sectionName === "Account" || sectionName === "All settings") {
      const parts = accountForm.name.trim().split(" ");
      const firstName = parts[0] || "Provider";
      const lastName = parts.slice(1).join(" ") || "";
      try {
        await updateProfileMutation.mutateAsync({
          firstName,
          lastName,
          phone: accountForm.phone,
          bio: accountForm.primarySkill,
        });
        toast.success("Account profile saved to backend!");
      } catch (err: any) {
        toast.error("Failed to persist profile: " + (err?.response?.data?.message || err.message));
      }
    }

    if (sectionName.toLowerCase().includes("availab") || sectionName === "All settings") {
      try {
        await updateAvailabilityMutation.mutateAsync({
          availability: !availability.vacationMode,
        });
        toast.success("Availability status synced with backend!");
      } catch (err: any) {
        toast.error("Failed to persist availability: " + (err?.response?.data?.message || err.message));
      }
    }

    setSaveSuccessMsg(`${sectionName} preferences successfully saved.`);
    setHasUnsavedChanges(false);
    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 3500);
  };

  const notifyChange = () => {
    setHasUnsavedChanges(true);
  };

  // Render demo states
  if (demoMode === "loading") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <LoadingState
          title="Loading Account Preferences..."
          description="Fetching your security keys, payment gateway links, and notification settings."
        />
      </ProviderLayout>
    );
  }

  if (demoMode === "skeleton") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <SkeletonList count={3} />
      </ProviderLayout>
    );
  }

  if (demoMode === "error") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <ErrorState
          title="Failed to synchronize settings"
          description="We encountered an issue saving your privacy permissions to the cloud. Please verify your connection."
          errorCode="ERR_SETTINGS_SYNC_FAILED"
          onRetry={() => setDemoMode("content")}
        />
      </ProviderLayout>
    );
  }

  if (demoMode === "success") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <SuccessState
          title="Settings Successfully Saved"
          description="Your provider profile, instant payouts, and notification preferences are active across all mobile and web devices."
          actionLabel="Return to Settings"
          onAction={() => setDemoMode("content")}
        />
      </ProviderLayout>
    );
  }

  return (
    <ProviderLayout>
      <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs text-indigo-900 dark:border-indigo-500/20 dark:bg-indigo-950/20 dark:text-indigo-200">
        <p className="font-bold">Provider Profile & Availability Settings</p>
        <p className="mt-1">
          Profile details, marketplace skills, and on-demand availability are directly synced with user-service and the matching engine.
        </p>
      </div>

      {/* Save Toast Notification */}
      <AnimatePresence>
        {saveSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl"
          >
            <FiCheckCircle className="h-5 w-5" />
            <span>{saveSuccessMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-3xl">
            Provider Settings & Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-neutral-400">
            Configure your account identity, security, payouts, operational schedule, and theme.
          </p>
        </div>

        {hasUnsavedChanges && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 self-end sm:self-center"
          >
            <Button
              onClick={() => handleTriggerSave("All settings")}
              className="h-10 rounded-xl bg-indigo-600 px-4 font-semibold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500"
            >
              <FiSave className="mr-2 h-4 w-4" />
              Save All Changes
            </Button>
          </motion.div>
        )}
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Navigation Sidebar */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24 border border-slate-200/80 bg-white/90 p-3 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <nav aria-label="Settings navigation" className="space-y-1">
              {[
                { id: "account", label: "Account", desc: "Profile & Identity", icon: FiUser },
                { id: "notifications", label: "Notifications", desc: "Alerts & Audio Chimes", icon: FiBell },
                { id: "privacy", label: "Privacy", desc: "Location & Visibility", icon: FiShield },
                { id: "security", label: "Security", desc: "2FA, Biometrics & Passwords", icon: FiLock },
                { id: "payments", label: "Payments", desc: "Bank Account & UPI Payouts", icon: FiCreditCard },
                { id: "availability", label: "Availability", desc: "Work Hours & Instant Mode", icon: FiClock },
                { id: "theme", label: "Theme", desc: "Appearance & Mode", icon: FiSun },
                { id: "language", label: "Language", desc: "App Language & Locales", icon: FiGlobe },
              ].map((item) => {
                const active = activeSection === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id as SettingsSection)}
                    aria-current={active ? "true" : undefined}
                    className={`relative flex w-full items-center gap-3 rounded-xl p-3 text-left transition outline-none ${
                      active
                        ? "bg-indigo-50 font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-300 dark:hover:bg-white/5 dark:hover:text-white"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl transition ${
                        active
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                          : "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-neutral-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                      <p className="text-sm font-semibold truncate">{item.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                        {item.desc}
                      </p>
                    </div>
                    <FiChevronRight
                      className={`h-4 w-4 text-slate-400 transition ${
                        active ? "text-indigo-600 dark:text-indigo-400" : ""
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/5">
              <Button
                variant="ghost"
                onClick={() => setIsLogoutOpen(true)}
                className="w-full justify-start rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/20"
              >
                <FiLogOut className="mr-2 h-4 w-4" />
                <span>Log Out of ServiceHub</span>
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-8">
          {/* SECTION 1: ACCOUNT */}
          {activeSection === "account" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                    Account Profile & Verification
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Personal identity details and public marketplace credentials
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={
                      profileQuery.data?.verificationStatus === "VERIFIED"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                        : profileQuery.data?.verificationStatus === "REJECTED"
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    }
                  >
                    <FiShield className="mr-1 h-3 w-3" />
                    KYC {profileQuery.data?.verificationStatus || "PENDING"}
                  </Badge>
                  <Link
                    href="/provider/verification"
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                  >
                    Manage KYC
                  </Link>
                </div>
              </div>

              {/* Avatar Photo Section */}
              <div className="my-6 flex items-center gap-4">
                <div className="relative">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-lg shadow-indigo-500/30">
                    RS
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-neutral-900">
                    <FiCheck className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-neutral-100">
                    {accountForm.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Partner ID: <strong className="font-mono">PRV-89412</strong> • Tier 1 Master Technician
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="outline" className="h-8 rounded-lg text-xs font-medium">
                      Change Photo
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 rounded-lg text-xs text-slate-500">
                      Remove
                    </Button>
                  </div>
                </div>
              </div>

              {/* Account Form Fields */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTriggerSave("Account");
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Full Legal Name
                    </label>
                    <input
                      type="text"
                      value={accountForm.name}
                      onChange={(e) => {
                        setAccountForm({ ...accountForm, name: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Registered Phone Number
                    </label>
                    <input
                      type="text"
                      value={accountForm.phone}
                      onChange={(e) => {
                        setAccountForm({ ...accountForm, phone: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={accountForm.email}
                      onChange={(e) => {
                        setAccountForm({ ...accountForm, email: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Operating City
                    </label>
                    <input
                      type="text"
                      value={accountForm.city}
                      onChange={(e) => {
                        setAccountForm({ ...accountForm, city: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Primary Technical Specialty
                    </label>
                    <input
                      type="text"
                      value={accountForm.primarySkill}
                      onChange={(e) => {
                        setAccountForm({ ...accountForm, primarySkill: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      value={accountForm.experienceYears}
                      onChange={(e) => {
                        setAccountForm({ ...accountForm, experienceYears: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                {/* Service Radius Slider */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                        Maximum Service Radius
                      </p>
                      <p className="text-xs text-slate-500 dark:text-neutral-400">
                        Distance from current GPS location to receive job requests
                      </p>
                    </div>
                    <span className="font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                      {accountForm.serviceRadiusKm} km
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={30}
                    value={accountForm.serviceRadiusKm}
                    onChange={(e) => {
                      setAccountForm({ ...accountForm, serviceRadiusKm: Number(e.target.value) });
                      notifyChange();
                    }}
                    className="mt-3 w-full accent-indigo-600"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500"
                  >
                    Save Account Profile
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* SECTION 2: NOTIFICATIONS */}
          {activeSection === "notifications" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Notification Alerts & Sound
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Choose how and when you want to receive alerts for new bookings and chat messages
                </p>
              </div>

              <div className="mt-5 divide-y divide-slate-100 dark:divide-white/5">
                {/* Toggle 1 */}
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Instant Push Job Requests
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Receive immediate screen notifications when a customer in your radius books a service
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifications.pushJobs}
                    onChange={(v) => {
                      setNotifications({ ...notifications, pushJobs: v });
                      notifyChange();
                    }}
                    label="Toggle Push Job Requests"
                  />
                </div>

                {/* Toggle 2 */}
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      High-Value Job Surge Alerts
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Special sound and persistent popup for jobs exceeding ₹2,000
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifications.highValueAlerts}
                    onChange={(v) => {
                      setNotifications({ ...notifications, highValueAlerts: v });
                      notifyChange();
                    }}
                    label="Toggle High-Value Job Alerts"
                  />
                </div>

                {/* Toggle 3 */}
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Loud Broadcast Chime
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Play maximum volume audio alert even if phone is in vibrate mode
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifications.audioLouder}
                    onChange={(v) => {
                      setNotifications({ ...notifications, audioLouder: v });
                      notifyChange();
                    }}
                    label="Toggle Loud Chime"
                  />
                </div>

                {/* Toggle 4 */}
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      SMS Backup Notifications
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Send SMS text when mobile internet connection is unstable
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifications.smsAlerts}
                    onChange={(v) => {
                      setNotifications({ ...notifications, smsAlerts: v });
                      notifyChange();
                    }}
                    label="Toggle SMS Alerts"
                  />
                </div>

                {/* Toggle 5 */}
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Customer Chat Popups
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Show in-app messages immediately when active customer replies
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifications.customerChatAlerts}
                    onChange={(v) => {
                      setNotifications({ ...notifications, customerChatAlerts: v });
                      notifyChange();
                    }}
                    label="Toggle Customer Chat Alerts"
                  />
                </div>

                {/* Dropdown: Sound Tone */}
                <div className="py-4">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Incoming Job Alert Ringtone
                  </label>
                  <select
                    value={notifications.soundTone}
                    onChange={(e) => {
                      setNotifications({ ...notifications, soundTone: e.target.value });
                      notifyChange();
                    }}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  >
                    <option>Loud Chime (Partner Standard)</option>
                    <option>Urgent Radar Pulse</option>
                    <option>Subtle Bell Tone</option>
                    <option>Electronic Siren</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  onClick={() => handleTriggerSave("Notification preferences")}
                  className="h-10 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500"
                >
                  Save Notification Preferences
                </Button>
              </div>
            </Card>
          )}

          {/* SECTION 3: PRIVACY */}
          {activeSection === "privacy" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Privacy & Data Controls
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Control how your personal number and live GPS coordinates are shared with customers
                </p>
              </div>

              <div className="mt-5 divide-y divide-slate-100 dark:divide-white/5">
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Phone Number Masking (Proxy Calling)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Customers call a virtual toll-free bridge number. Your actual phone number remains hidden.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={privacy.maskPhoneNumber}
                    onChange={(v) => {
                      setPrivacy({ ...privacy, maskPhoneNumber: v });
                      notifyChange();
                    }}
                    label="Toggle Phone Number Masking"
                  />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Public Profile Visibility
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Show your profile in nearby top-rated technician directory searches
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={privacy.profileVisibleNearby}
                    onChange={(v) => {
                      setPrivacy({ ...privacy, profileVisibleNearby: v });
                      notifyChange();
                    }}
                    label="Toggle Profile Visibility"
                  />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Share Real-time GPS Only on Active Jobs
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Strictly pause GPS tracking when you are off-duty or in between accepted bookings
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={!privacy.shareLocationOffline}
                    onChange={(v) => {
                      setPrivacy({ ...privacy, shareLocationOffline: !v });
                      notifyChange();
                    }}
                    label="Toggle GPS Sharing on Active Jobs"
                  />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Display Verification & Skill Badges
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Show &ldquo;KYC Verified&rdquo; and &ldquo;Top Rated Specialist&rdquo; on customer-facing quote sheets
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={privacy.showExperienceBadge}
                    onChange={(v) => {
                      setPrivacy({ ...privacy, showExperienceBadge: v });
                      notifyChange();
                    }}
                    label="Toggle Verification Badges"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  onClick={() => handleTriggerSave("Privacy settings")}
                  className="h-10 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500"
                >
                  Save Privacy Settings
                </Button>
              </div>
            </Card>
          )}

          {/* SECTION 4: SECURITY */}
          {activeSection === "security" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Security, 2FA & Active Sessions
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Protect your partner account and bank payout credentials
                </p>
              </div>

              <div className="mt-5 space-y-6">
                {/* 2FA & Biometric Toggles */}
                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                        Two-Factor Authentication (2FA via SMS OTP)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-neutral-400">
                        Required when logging in from an unrecognized phone or laptop
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={security.twoFactorAuth}
                      onChange={(v) => {
                        setSecurity({ ...security, twoFactorAuth: v });
                        notifyChange();
                      }}
                      label="Toggle 2FA"
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                        Biometric Quick Login (Fingerprint / Face ID)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-neutral-400">
                        Enable instant unlock on mobile app without typing password
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={security.biometricLogin}
                      onChange={(v) => {
                        setSecurity({ ...security, biometricLogin: v });
                        notifyChange();
                      }}
                      label="Toggle Biometric Login"
                    />
                  </div>
                </div>

                {/* Password Change Form */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Change Password
                  </h4>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="password"
                      placeholder="Current Password"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                    <input
                      type="password"
                      placeholder="New Password (min 8 chars)"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                    <input
                      type="password"
                      placeholder="Confirm New Password"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleTriggerSave("Password")}
                    className="mt-3 h-8 rounded-lg bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    Update Password
                  </Button>
                </div>

                {/* Active Sessions */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Active Signed-In Devices
                  </h4>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex items-center gap-3">
                        <FiSmartphone className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Samsung Galaxy S23 (ServiceHub Partner App)
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Pune, India • Current active device
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-emerald-100 text-emerald-800 text-[10px] dark:bg-emerald-500/20 dark:text-emerald-300">
                        This Device
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                      <div className="flex items-center gap-3">
                        <FiGlobe className="h-5 w-5 text-slate-400" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Chrome on Windows 11 (Provider Web Console)
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Pune, India • Logged in 2 hours ago
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                      >
                        Sign Out
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* SECTION 5: PAYMENTS */}
          {activeSection === "payments" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Bank Accounts & Payout Methods
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Manage where your service earnings and instant withdrawals get deposited
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTriggerSave("Payment settings");
                }}
                className="mt-5 space-y-5"
              >
                {/* Instant Payout Toggle */}
                <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/20">
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                      Instant Payout to UPI / Bank
                    </h4>
                    <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                      Enable real-time bank deposits within 60 seconds after completing a job
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={payments.instantPayoutEnabled}
                    onChange={(v) => {
                      setPayments({ ...payments, instantPayoutEnabled: v });
                      notifyChange();
                    }}
                    label="Toggle Instant Payout"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={payments.bankName}
                      onChange={(e) => {
                        setPayments({ ...payments, bankName: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Bank Account Number
                    </label>
                    <input
                      type="text"
                      value={payments.accountNumber}
                      onChange={(e) => {
                        setPayments({ ...payments, accountNumber: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      value={payments.ifscCode}
                      onChange={(e) => {
                        setPayments({ ...payments, ifscCode: e.target.value.toUpperCase() });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm uppercase outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Primary UPI ID (VPA)
                    </label>
                    <input
                      type="text"
                      value={payments.upiId}
                      onChange={(e) => {
                        setPayments({ ...payments, upiId: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      PAN Card Number
                    </label>
                    <input
                      type="text"
                      value={payments.panNumber}
                      onChange={(e) => {
                        setPayments({ ...payments, panNumber: e.target.value.toUpperCase() });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm uppercase outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Automated Daily Settlement Schedule
                    </label>
                    <select
                      value={payments.autoSweepSchedule}
                      onChange={(e) => {
                        setPayments({ ...payments, autoSweepSchedule: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option>Daily at 7:30 PM (Recommended)</option>
                      <option>Twice Daily (1:00 PM & 8:00 PM)</option>
                      <option>Weekly (Every Monday Morning)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-emerald-600 px-6 font-semibold text-white shadow-md hover:bg-emerald-700"
                  >
                    Save Banking Details
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* SECTION 6: AVAILABILITY */}
          {activeSection === "availability" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Availability & Working Schedule
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Set your daily working hours, instant booking modes, and vacation dates
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTriggerSave("Availability schedule");
                }}
                className="mt-5 space-y-5"
              >
                {/* Instant Request Mode */}
                <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-500/20 dark:bg-indigo-950/20">
                  <div>
                    <h4 className="text-sm font-bold text-indigo-950 dark:text-indigo-200">
                      Instant Booking / On-Demand Mode
                    </h4>
                    <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80">
                      Receive immediate 15-minute response jobs when currently free
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={availability.instantRequestMode}
                    onChange={(v) => {
                      setAvailability({ ...availability, instantRequestMode: v });
                      notifyChange();
                    }}
                    label="Toggle Instant Booking Mode"
                  />
                </div>

                {/* Auto Accept Jobs */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Auto-Accept Nearby Jobs (&lt; 3 km)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Instantly confirm bookings within walking/short driving distance without manual tap
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={availability.autoAcceptRadius3Km}
                    onChange={(v) => {
                      setAvailability({ ...availability, autoAcceptRadius3Km: v });
                      notifyChange();
                    }}
                    label="Toggle Auto-Accept Nearby Jobs"
                  />
                </div>

                {/* Operating Days Selector */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Weekly Working Days
                  </label>
                  <div className="grid grid-cols-7 gap-2">
                    {(
                      [
                        { key: "mon", label: "Mon" },
                        { key: "tue", label: "Tue" },
                        { key: "wed", label: "Wed" },
                        { key: "thu", label: "Thu" },
                        { key: "fri", label: "Fri" },
                        { key: "sat", label: "Sat" },
                        { key: "sun", label: "Sun" },
                      ] as const
                    ).map((day) => {
                      const isWorking = availability.workDays[day.key];
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => {
                            setAvailability({
                              ...availability,
                              workDays: {
                                ...availability.workDays,
                                [day.key]: !isWorking,
                              },
                            });
                            notifyChange();
                          }}
                          className={`flex flex-col items-center justify-center rounded-xl py-3 text-xs font-bold transition ${
                            isWorking
                              ? "bg-indigo-600 text-white shadow-sm"
                              : "border border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-neutral-500"
                          }`}
                        >
                          <span>{day.label}</span>
                          <span className="mt-1 text-[10px] font-normal">
                            {isWorking ? "Active" : "Off"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Working Hours */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Daily Start Time
                    </label>
                    <input
                      type="time"
                      value={availability.dailyStartTime}
                      onChange={(e) => {
                        setAvailability({ ...availability, dailyStartTime: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Daily End Time
                    </label>
                    <input
                      type="time"
                      value={availability.dailyEndTime}
                      onChange={(e) => {
                        setAvailability({ ...availability, dailyEndTime: e.target.value });
                        notifyChange();
                      }}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                {/* Vacation Mode */}
                <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">
                      Out of Town / Vacation Mode
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Temporarily pause all incoming requests without hurting your acceptance rating
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={availability.vacationMode}
                    onChange={(v) => {
                      setAvailability({ ...availability, vacationMode: v });
                      notifyChange();
                    }}
                    label="Toggle Vacation Mode"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500"
                  >
                    Save Working Hours
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* SECTION 7: THEME */}
          {activeSection === "theme" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Appearance & Theme
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Select your interface theme or sync automatically with your device system preferences
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Light Theme Card */}
                <button
                  type="button"
                  onClick={() => {
                    setTheme("light");
                    handleTriggerSave("Light theme");
                  }}
                  className={`flex flex-col items-center rounded-2xl border p-5 text-center transition ${
                    theme === "light"
                      ? "border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/30"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-neutral-800"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                    <FiSun className="h-6 w-6" />
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-neutral-100">
                    Light Mode
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Crisp white design for bright daylight outdoor operations
                  </p>
                  {theme === "light" && (
                    <Badge className="mt-3 bg-indigo-600 text-white">Active</Badge>
                  )}
                </button>

                {/* Dark Theme Card */}
                <button
                  type="button"
                  onClick={() => {
                    setTheme("dark");
                    handleTriggerSave("Dark theme");
                  }}
                  className={`flex flex-col items-center rounded-2xl border p-5 text-center transition ${
                    theme === "dark"
                      ? "border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/30"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-neutral-800"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-900 text-indigo-200">
                    <FiMoon className="h-6 w-6" />
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-neutral-100">
                    Dark Mode
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-500">
                    OLED black theme to conserve mobile battery during shifts
                  </p>
                  {theme === "dark" && (
                    <Badge className="mt-3 bg-indigo-600 text-white">Active</Badge>
                  )}
                </button>

                {/* System Theme Card */}
                <button
                  type="button"
                  onClick={() => {
                    setTheme("system");
                    handleTriggerSave("System theme");
                  }}
                  className={`flex flex-col items-center rounded-2xl border p-5 text-center transition ${
                    theme === "system"
                      ? "border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/30"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-neutral-800"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-neutral-200">
                    <FiZap className="h-6 w-6" />
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-neutral-100">
                    System Preference
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Match automatically with your operating system settings
                  </p>
                  {theme === "system" && (
                    <Badge className="mt-3 bg-indigo-600 text-white">Active</Badge>
                  )}
                </button>
              </div>
            </Card>
          )}

          {/* SECTION 8: LANGUAGE */}
          {activeSection === "language" && (
            <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="border-b border-slate-100 pb-4 dark:border-white/5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Language & Regional Dialect
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Select your primary language for navigation, customer invoices, and voice prompts
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {LANGUAGES.map((lang) => {
                  const isSelected = selectedLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setSelectedLanguage(lang.code);
                        handleTriggerSave(`Language (${lang.name})`);
                      }}
                      className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/70 shadow-sm ring-1 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-500/15"
                          : "border-slate-200 bg-white hover:bg-slate-50 dark:border-white/10 dark:bg-neutral-800 dark:hover:bg-white/5"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-neutral-100">
                          {lang.nativeName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                          {lang.name}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                          <FiCheck className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmationDialog
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
      />
    </ProviderLayout>
  );
}
