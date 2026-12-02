// components/Provider/Business/ProviderBusiness.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCompass,
  FiDollarSign,
  FiEdit,
  FiEdit2,
  FiEye,
  FiGlobe,
  FiLayers,
  FiMail,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiPlus,
  FiSave,
  FiShield,
  FiStar,
  FiTool,
  FiTrash2,
  FiUploadCloud,
  FiUser,
  FiX,
  FiZap,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "../Layout";
import toast from "react-hot-toast";
import { useUpdateProviderProfile } from "@/hooks/ProviderHooks";
import { useProviderKycSummary } from "@/hooks/KycHooks";
import { useAddProviderHoliday, useAddProviderPricing, useAddProviderSkill, useProviderHolidays, useProviderPricing, useProviderSkills, useRemoveProviderHoliday, useRemoveProviderPricing, useRemoveProviderSkill, useProviderCoverage, useCreateCoverage, useUpdateCoverage } from "@/hooks/BusinessHooks";

export interface SkillItem {
  id: string;
  name: string;
  expertise: "Beginner" | "Intermediate" | "Expert" | "Master Pro";
  certifications: string;
  yearsExperience: number;
}

export interface PricingItem {
  id: string;
  serviceCategory: string;
  serviceName: string;
  startingPrice: number;
  hourlyPrice: number | null;
  additionalCharges: string;
}

export interface DayAvailability {
  day: string;
  available: boolean;
  startTime: string;
  endTime: string;
}

export interface HolidaySchedule {
  id: string;
  name: string;
  date: string;
  type: "Public Holiday" | "Personal Off" | "Maintenance";
}

const INITIAL_SKILLS: SkillItem[] = [
  {
    id: "s-1",
    name: "Copper Pipe Brazing & Hydrostatic Leak Repair",
    expertise: "Master Pro",
    certifications: "NSDC Level 4 Pipe Fitting",
    yearsExperience: 8,
  },
  {
    id: "s-2",
    name: "Split & Inverter AC Diagnostics & Gas Recharging",
    expertise: "Expert",
    certifications: "Daikin & Voltas Factory Certified Pro",
    yearsExperience: 6,
  },
  {
    id: "s-3",
    name: "High-pressure Jet Washing & Deep Coil Cleaning",
    expertise: "Expert",
    certifications: "HVAC Safety & Coil Cleaning Standard",
    yearsExperience: 5,
  },
  {
    id: "s-4",
    name: "Sanitary Fixture & Concealed Cistern Installation",
    expertise: "Intermediate",
    certifications: "Jaquar Authorized Technician Certificate",
    yearsExperience: 4,
  },
];

const AVAILABLE_CATEGORIES = [
  {
    id: "plumbing",
    name: "Plumbing",
    icon: "🚰",
    description: "Pipes, faucets, water heaters, drainage & pumps",
  },
  {
    id: "electrical",
    name: "Electrical",
    icon: "⚡",
    description: "Wiring, switchboards, MCBs, inverter & chandeliers",
  },
  {
    id: "ac-repair",
    name: "AC Repair",
    icon: "❄️",
    description: "Deep jet cleaning, gas charging, PCB & cooling repair",
  },
  {
    id: "appliance-repair",
    name: "Appliance Repair",
    icon: "🔌",
    description: "Washing machine, refrigerator, microwave & ovens",
  },
  {
    id: "cleaning",
    name: "Cleaning",
    icon: "✨",
    description: "Full home sanitization, kitchen, sofa & bathroom deep clean",
  },
  {
    id: "carpentry",
    name: "Carpentry",
    icon: "🪚",
    description: "Furniture repair, locks, doors, hinges & custom wood craft",
  },
  {
    id: "painting",
    name: "Painting & Waterproofing",
    icon: "🎨",
    description: "Interior walls, damp sealing, putty & enamel finishes",
  },
  {
    id: "pest-control",
    name: "Pest Control",
    icon: "🛡️",
    description: "Termites, cockroaches, herbal bed bug & rodent treatment",
  },
];

const INITIAL_PRICING: PricingItem[] = [
  {
    id: "p-1",
    serviceCategory: "AC Repair",
    serviceName: "Split AC Deep Jet Foam Service",
    startingPrice: 499,
    hourlyPrice: 250,
    additionalCharges: "₹199 outdoor unit bracket mount if needed",
  },
  {
    id: "p-2",
    serviceCategory: "AC Repair",
    serviceName: "Refrigerant Gas Refill (R-32 / R-410A)",
    startingPrice: 1800,
    hourlyPrice: null,
    additionalCharges: "₹350 nitrogen leak test fee",
  },
  {
    id: "p-3",
    serviceCategory: "Plumbing",
    serviceName: "Concealed Pipe Leakage Detection",
    startingPrice: 399,
    hourlyPrice: 300,
    additionalCharges: "Wall dismantling / civil work billed separately",
  },
  {
    id: "p-4",
    serviceCategory: "Plumbing",
    serviceName: "Tap & Sanitary Valve Replacement",
    startingPrice: 199,
    hourlyPrice: 150,
    additionalCharges: "Spares/fixtures billed at actual MRP",
  },
  {
    id: "p-5",
    serviceCategory: "Electrical",
    serviceName: "Switchboard Replacement & Tripping Check",
    startingPrice: 249,
    hourlyPrice: 200,
    additionalCharges: "₹100 urgent night callout fee after 8 PM",
  },
];

const INITIAL_AVAILABILITY: DayAvailability[] = [
  { day: "Monday", available: true, startTime: "08:30", endTime: "19:30" },
  { day: "Tuesday", available: true, startTime: "08:30", endTime: "19:30" },
  { day: "Wednesday", available: true, startTime: "08:30", endTime: "19:30" },
  { day: "Thursday", available: true, startTime: "08:30", endTime: "19:30" },
  { day: "Friday", available: true, startTime: "08:30", endTime: "19:30" },
  { day: "Saturday", available: true, startTime: "09:00", endTime: "20:00" },
  { day: "Sunday", available: false, startTime: "10:00", endTime: "16:00" },
];

const INITIAL_HOLIDAYS: HolidaySchedule[] = [
  { id: "h-1", name: "Diwali Festivities", date: "2026-11-08", type: "Public Holiday" },
  { id: "h-2", name: "Personal Leave / Family", date: "2026-10-24", type: "Personal Off" },
  { id: "h-3", name: "Service Vehicle & Tools Servicing", date: "2026-10-31", type: "Maintenance" },
];

export default function ProviderBusiness() {
  const [activeSection, setActiveSection] = useState<
    "profile" | "skills" | "categories" | "pricing" | "availability" | "hours" | "radius"
  >("profile");

  // Profile State
  const [profile, setProfile] = useState({
    name: "Rahul Sharma",
    phone: "+91 98765 43210",
    email: "rahul.services@servicehub.in",
    avatar: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80",
    isVerified: true,
    verificationTier: "Elite Pro - Verified Background & Skill Check",
    bio: "Certified Master Technician with over 8 years of on-ground experience in residential and commercial plumbing, split AC repairs, leak detections, and sanitary installations. 5-star customer rating across 180+ bookings in Noida & Greater Noida.",
    experienceYears: 8,
    location: "Sector 18, Commercial Belt, Noida, Uttar Pradesh, 201301",
    alternatePhone: "+91 98111 22334",
  });

  const [editProfileModal, setEditProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState(profile);

  // Skills State
  
  // Remote state
  const kycSummaryQuery = useProviderKycSummary();
  const skillsQuery = useProviderSkills();
  const pricingQuery = useProviderPricing();
  const holidaysQuery = useProviderHolidays();
  
  const addSkillMutation = useAddProviderSkill();
  const removeSkillMutation = useRemoveProviderSkill();
  const addPricingMutation = useAddProviderPricing();
  const removePricingMutation = useRemoveProviderPricing();
  const addHolidayMutation = useAddProviderHoliday();
  const removeHolidayMutation = useRemoveProviderHoliday();

  const skills = (skillsQuery.data as unknown as SkillItem[]) || [];
  const pricingList = (pricingQuery.data as unknown as PricingItem[]) || [];
  const holidays = (holidaysQuery.data as unknown as HolidaySchedule[]) || [];

  const [skillModal, setSkillModal] = useState<null | {
    mode: "add" | "edit";
    data: SkillItem;
  }>(null);

  // Categories State
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "plumbing",
    "electrical",
    "ac-repair",
  ]);

  // Pricing State
  
  const [pricingModal, setPricingModal] = useState<null | {
    mode: "add" | "edit";
    data: PricingItem;
  }>(null);

  // Availability State
  const [weeklyAvailability, setWeeklyAvailability] = useState<DayAvailability[]>(INITIAL_AVAILABILITY);

  // Working Hours State
  const [workingHours, setWorkingHours] = useState({
    dailyHoursSummary: "11 Hours / Day",
    breakStart: "13:00",
    breakEnd: "14:00",
    customScheduleNote: "Flexible emergency callout allowed upon prior telephone confirmation.",
  });
  
  const [newHolidayModal, setNewHolidayModal] = useState(false);
  const [holidayForm, setHolidayForm] = useState({
    name: "",
    date: "",
    type: "Personal Off" as HolidaySchedule["type"],
  });

  // Radius State
  const { data: coverageList } = useProviderCoverage();
  const createCoverageMutation = useCreateCoverage();
  const updateCoverageMutation = useUpdateCoverage();
  const [travelRadiusKm, setTravelRadiusKm] = useState<number>(20);

  // Sync radius from backend when loaded
  useEffect(() => {
    if (coverageList && coverageList.length > 0 && coverageList[0].radiusKm) {
      setTravelRadiusKm(Math.round(coverageList[0].radiusKm));
    }
  }, [coverageList]);

  const handleSaveRadius = () => {
    if (coverageList && coverageList.length > 0) {
      updateCoverageMutation.mutate(
        { id: coverageList[0].id, data: { radiusKm: travelRadiusKm } },
        {
          onSuccess: () => toast.success("Service radius updated successfully!"),
          onError: () => toast.error("Failed to update service radius"),
        }
      );
    } else {
      createCoverageMutation.mutate(
        { serviceId: "00000000-0000-0000-0000-000000000000", radiusKm: travelRadiusKm },
        {
          onSuccess: () => toast.success("Service radius saved successfully!"),
          onError: () => toast.error("Failed to save service radius"),
        }
      );
    }
  };

  // Handlers
  const updateProfileMutation = useUpdateProviderProfile();
  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      firstName: profileForm.name.split(' ')[0] || 'Unknown',
      lastName: profileForm.name.split(' ').slice(1).join(' ') || 'Unknown',
      phone: profileForm.phone.replace(/\s+/g, ''),
      bio: profileForm.bio,
      profileImageUrl: profileForm.avatar,
    }, {
      onSuccess: () => {
        setProfile(profileForm);
        setEditProfileModal(false);
        toast.success('Business profile saved successfully!');
      },
      onError: () => {
        toast.error('Failed to save profile.');
      }
    });
  };

  const handleToggleCategory = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
    toast("Category preference kept locally only — no backend endpoint persists it.", { icon: "⚠️" });
  };

  const handleSaveSkill = () => {
    if (!skillModal) return;
    if (skillModal.mode === "add") {
      addSkillMutation.mutate(skillModal.data as any, { onSuccess: () => setSkillModal(null) });
    } else {
      // Edit not supported by backend yet, treat as add for now
      addSkillMutation.mutate(skillModal.data as any, { onSuccess: () => setSkillModal(null) });
    }
  };

  const handleRemoveSkill = (id: string) => {
    removeSkillMutation.mutate(id);
  };

  const handleSavePricing = () => {
    if (!pricingModal) return;
    if (pricingModal.mode === "add") {
      addPricingMutation.mutate(pricingModal.data as any, { onSuccess: () => setPricingModal(null) });
    } else {
      addPricingMutation.mutate(pricingModal.data as any, { onSuccess: () => setPricingModal(null) });
    }
  };

  const handleRemovePricing = (id: string) => {
    removePricingMutation.mutate(id);
  };

  const handleToggleDay = (dayIndex: number) => {
    setWeeklyAvailability((prev) =>
      prev.map((item, idx) =>
        idx === dayIndex ? { ...item, available: !item.available } : item
      )
    );
  };

  const handleTimeChange = (
    dayIndex: number,
    field: "startTime" | "endTime",
    val: string
  ) => {
    setWeeklyAvailability((prev) =>
      prev.map((item, idx) =>
        idx === dayIndex ? { ...item, [field]: val } : item
      )
    );
  };

  const handleAddHoliday = () => {
    if (!holidayForm.name || !holidayForm.date) {
      toast.error("Please enter holiday name and date");
      return;
    }
    addHolidayMutation.mutate(holidayForm as any, { onSuccess: () => {
      setNewHolidayModal(false);
      setHolidayForm({ name: "", date: "", type: "Personal Off" });
    }});
  };

  const handleRemoveHoliday = (id: string) => {
    removeHolidayMutation.mutate(id);
  };

  // Nav tabs
  const SUB_NAV = [
    { key: "profile", label: "Profile", icon: FiUser },
    { key: "skills", label: "Skills & Certs", icon: FiAward },
    { key: "categories", label: "Service Categories", icon: FiLayers },
    { key: "pricing", label: "Pricing Setup", icon: FiDollarSign },
    { key: "availability", label: "Weekly Schedule", icon: FiCalendar },
    { key: "hours", label: "Working Hours", icon: FiClock },
    { key: "radius", label: "Service Radius", icon: FiCompass },
  ] as const;

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          <p className="font-bold">Local demo data — not saved to the backend</p>
          <p className="mt-1">
            This screen manages business details locally in the browser. No backend endpoint
            persists them yet, so changes are lost on reload. Use the Availability screen for the
            live online/offline toggle.
          </p>
        </div>
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Business Management
              </h1>
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                Verified Pro Profile
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
              Configure your business profile, trade skills, service catalog, pricing, weekly schedule, and travel coverage.
            </p>
          </div>

          <Button
            onClick={() => {
              setProfileForm(profile);
              setEditProfileModal(true);
            }}
            size="sm"
            className="gap-2 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-700"
          >
            <FiEdit2 className="h-4 w-4" />
            Edit Profile
          </Button>
        </div>

        {/* Tab Selection Carousel / Horizontal Scroller */}
        <div className="flex overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-sm scrollbar-none dark:border-white/10 dark:bg-neutral-900/90">
          <div className="flex gap-1.5">
            {SUB_NAV.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveSection(item.key)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENT TABS */}

        {/* 1. PROFILE SECTION */}
        {activeSection === "profile" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 lg:grid-cols-3"
          >
            {/* Left Col: Photo & Main summary */}
            <Card className="gap-5 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="h-28 w-28 rounded-3xl object-cover ring-4 ring-indigo-500/20 shadow-lg"
                  />
                  <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
                    <FiCheckCircle className="h-4 w-4" />
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold">{profile.name}</h2>
                <div className="mt-1 flex items-center gap-1.5">
                  <FiShield className="h-4 w-4 text-indigo-500" />
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {profile.verificationTier}
                  </span>
                </div>

                <div className="mt-4 flex w-full items-center justify-around border-y border-slate-100 py-3 text-center dark:border-white/5">
                  <div>
                    <span className="text-xl font-bold text-slate-900 dark:text-white">
                      {profile.experienceYears}+
                    </span>
                    <p className="text-[11px] text-slate-500">Years Exp</p>
                  </div>
                  <div className="h-7 w-px bg-slate-200 dark:bg-white/10" />
                  <div>
                    <span className="text-xl font-bold text-slate-900 dark:text-white">
                      4.9 ★
                    </span>
                    <p className="text-[11px] text-slate-500">Rating (184)</p>
                  </div>
                  <div className="h-7 w-px bg-slate-200 dark:bg-white/10" />
                  <div>
                    <span className="text-xl font-bold text-slate-900 dark:text-white">
                      98%
                    </span>
                    <p className="text-[11px] text-slate-500">Job Success</p>
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setProfileForm(profile);
                    setEditProfileModal(true);
                  }}
                  variant="outline"
                  className="mt-4 w-full gap-2 rounded-xl"
                >
                  <FiEdit2 className="h-4 w-4" />
                  Edit Profile Details
                </Button>
              </div>
            </Card>

            {/* Right 2 cols: Profile Details */}
            <Card className="gap-6 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm lg:col-span-2 dark:border-white/10 dark:bg-neutral-900/80">
              <div>
                <h3 className="text-base font-bold">About & Professional Bio</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-neutral-300">
                  {profile.bio}
                </p>
              </div>

              <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-white/5">
                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-neutral-800/50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                    <FiPhone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Primary Phone</p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {profile.phone}
                    </p>
                    <span className="text-[11px] text-emerald-600">✓ Verified OTP</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-neutral-800/50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                    <FiMail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Email Address</p>
                    <p className="font-semibold text-slate-800 dark:text-white truncate">
                      {profile.email}
                    </p>
                    <span className="text-[11px] text-emerald-600">✓ Verified Email</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 sm:col-span-2 dark:bg-neutral-800/50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                    <FiMapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Operating Base & Service Center
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {profile.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Verification & KYC Status Badges */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.02]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FiShield className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Identity &amp; KYC Verification: {kycSummaryQuery.data?.verificationStatus || "PENDING"}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-neutral-400">
                        {kycSummaryQuery.data
                          ? `${kycSummaryQuery.data.uploadedCount} uploaded · ${kycSummaryQuery.data.verifiedCount} verified · ${kycSummaryQuery.data.pendingCount} pending`
                          : "Upload Aadhaar & PAN documents in the KYC Verification Center."}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/provider/verification"
                    className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Open KYC Vault
                  </Link>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* 2. SKILLS SECTION */}
        {activeSection === "skills" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Skills, Expertise & Certifications</h3>
                <p className="text-xs text-slate-500">
                  Highlight your core trade qualifications, experience levels, and licensed certificates.
                </p>
              </div>

              <Button
                onClick={() =>
                  setSkillModal({
                    mode: "add",
                    data: {
                      id: "",
                      name: "",
                      expertise: "Expert",
                      certifications: "",
                      yearsExperience: 5,
                    },
                  })
                }
                size="sm"
                className="gap-1.5 rounded-xl bg-indigo-600 text-white"
              >
                <FiPlus className="h-4 w-4" />
                Add Skill / Cert
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {skills.map((skill) => (
                <Card
                  key={skill.id}
                  className="group relative gap-3 rounded-2xl border-slate-200/80 bg-white/80 p-5 shadow-sm transition hover:border-indigo-300 dark:border-white/10 dark:bg-neutral-900/80"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {skill.name}
                      </h4>
                      <Badge className="mt-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {skill.expertise}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1 opacity-90 transition group-hover:opacity-100">
                      <button
                        onClick={() =>
                          setSkillModal({ mode: "edit", data: skill })
                        }
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800"
                        title="Edit skill"
                      >
                        <FiEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleRemoveSkill(skill.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Delete skill"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-neutral-400">
                    <p className="flex items-center gap-1.5">
                      <FiAward className="h-3.5 w-3.5 text-amber-500" />
                      <span className="font-semibold text-slate-700 dark:text-neutral-300">
                        Cert:
                      </span>{" "}
                      {skill.certifications || "Verified Practical Testing"}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <FiClock className="h-3.5 w-3.5 text-indigo-500" />
                      <span className="font-semibold text-slate-700 dark:text-neutral-300">
                        Experience:
                      </span>{" "}
                      {skill.yearsExperience} Years on ground
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* 3. SERVICE CATEGORIES */}
        {activeSection === "categories" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold">Select Service Categories You Serve</h3>
              <p className="text-xs text-slate-500">
                You will only receive customer leads and emergency dispatch calls for the categories selected below.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {AVAILABLE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleToggleCategory(cat.id)}
                    className={`flex flex-col text-left rounded-2xl border p-4 transition-all duration-200 ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/30"
                        : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-neutral-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{cat.icon}</span>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "border border-slate-300 text-transparent dark:border-neutral-600"
                        }`}
                      >
                        ✓
                      </span>
                    </div>

                    <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                      {cat.name}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                      {cat.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* 4. PRICING MANAGEMENT */}
        {activeSection === "pricing" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Pricing & Rate Card Management</h3>
                <p className="text-xs text-slate-500">
                  Set starting charges, hourly labor estimates, and standard additional condition fees.
                </p>
              </div>

              <Button
                onClick={() =>
                  setPricingModal({
                    mode: "add",
                    data: {
                      id: "",
                      serviceCategory: "Plumbing",
                      serviceName: "",
                      startingPrice: 299,
                      hourlyPrice: 200,
                      additionalCharges: "",
                    },
                  })
                }
                size="sm"
                className="gap-1.5 rounded-xl bg-indigo-600 text-white"
              >
                <FiPlus className="h-4 w-4" />
                Add Service Rate
              </Button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase dark:border-white/10">
                    <th className="p-4 font-semibold">Service Name</th>
                    <th className="p-4 font-semibold">Category</th>
                    <th className="p-4 font-semibold text-right">Starting Price</th>
                    <th className="p-4 font-semibold text-right">Hourly Rate</th>
                    <th className="p-4 font-semibold">Additional Charges & Notes</th>
                    <th className="p-4 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {pricingList.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/50 dark:hover:bg-neutral-800/40"
                    >
                      <td className="p-4 font-bold text-slate-900 dark:text-white">
                        {item.serviceName}
                      </td>
                      <td className="p-4">
                        <Badge className="bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-300">
                          {item.serviceCategory}
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                        ₹{item.startingPrice}
                      </td>
                      <td className="p-4 text-right font-medium text-slate-600 dark:text-neutral-300">
                        {item.hourlyPrice ? `₹${item.hourlyPrice}/hr` : "Flat Charge"}
                      </td>
                      <td className="p-4 text-slate-500 max-w-xs truncate">
                        {item.additionalCharges || "None"}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() =>
                              setPricingModal({ mode: "edit", data: item })
                            }
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800"
                            title="Edit price"
                          >
                            <FiEdit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleRemovePricing(item.id)}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete price"
                          >
                            <FiTrash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* 5. AVAILABILITY SECTION */}
        {activeSection === "availability" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold">Weekly Roster & Available Shifts</h3>
                <p className="text-xs text-slate-500">
                  Toggle availability for each day of the week and define your operating service windows.
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setWeeklyAvailability((prev) =>
                      prev.map((d) => ({ ...d, available: true }))
                    );
                    toast("Availability change is local only — use the Availability screen for the live toggle.", { icon: "⚠️" });
                  }}
                  variant="outline"
                  size="xs"
                  className="rounded-lg text-xs"
                >
                  Mark All Available
                </Button>
                <Button
                  onClick={() => {
                    const monday = weeklyAvailability[0];
                    setWeeklyAvailability((prev) =>
                      prev.map((d, i) =>
                        i < 5
                          ? { ...d, startTime: monday.startTime, endTime: monday.endTime }
                          : d
                      )
                    );
                    toast("Hours change is local only — no backend endpoint persists it.", { icon: "⚠️" });
                  }}
                  variant="outline"
                  size="xs"
                  className="rounded-lg text-xs"
                >
                  Sync Weekday Hours
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              {weeklyAvailability.map((slot, index) => (
                <div
                  key={slot.day}
                  className={`flex flex-col gap-3 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
                    slot.available
                      ? "border-slate-200 bg-white/80 shadow-sm dark:border-white/10 dark:bg-neutral-900/80"
                      : "border-slate-100 bg-slate-50/50 opacity-60 dark:border-white/5 dark:bg-neutral-900/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleDay(index)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        slot.available ? "bg-emerald-500" : "bg-slate-300 dark:bg-neutral-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          slot.available ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {slot.day}
                      </h4>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {slot.available ? "Open for bookings" : "Off / Unavailable"}
                      </span>
                    </div>
                  </div>

                  {slot.available ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400">Shift Hours:</span>
                      <input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) =>
                          handleTimeChange(index, "startTime", e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                      />
                      <span className="text-slate-400">to</span>
                      <input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) =>
                          handleTimeChange(index, "endTime", e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 italic">
                      No customer appointments will be booked
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* 6. WORKING HOURS & HOLIDAYS */}
        {activeSection === "hours" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            {/* Left: Daily Working Hours & Break Time */}
            <Card className="gap-5 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <h3 className="text-base font-bold">Daily Hours & Scheduled Break</h3>
              <p className="text-xs text-slate-500">
                Customers cannot book arrival slots that overlap with your configured break time.
              </p>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-neutral-300">
                    Daily Maximum Operating Hours
                  </label>
                  <input
                    type="text"
                    value={workingHours.dailyHoursSummary}
                    onChange={(e) =>
                      setWorkingHours({
                        ...workingHours,
                        dailyHoursSummary: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Lunch / Rest Break Start
                    </label>
                    <input
                      type="time"
                      value={workingHours.breakStart}
                      onChange={(e) =>
                        setWorkingHours({
                          ...workingHours,
                          breakStart: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Lunch / Rest Break End
                    </label>
                    <input
                      type="time"
                      value={workingHours.breakEnd}
                      onChange={(e) =>
                        setWorkingHours({
                          ...workingHours,
                          breakEnd: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-neutral-300">
                    Custom Schedule Overrides / Emergency Rules
                  </label>
                  <textarea
                    rows={3}
                    value={workingHours.customScheduleNote}
                    onChange={(e) =>
                      setWorkingHours({
                        ...workingHours,
                        customScheduleNote: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-neutral-800"
                  />
                </div>

                <Button
                  onClick={() => toast("Working hours are local only — no backend endpoint persists them.", { icon: "⚠️" })}
                  className="w-full rounded-xl bg-indigo-600 text-white"
                >
                  <FiSave className="mr-2 h-4 w-4" />
                  Save Working Hours
                </Button>
              </div>
            </Card>

            {/* Right: Blocked Dates & Holidays */}
            <Card className="gap-5 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">Blocked Dates & Holidays</h3>
                  <p className="text-xs text-slate-500">
                    Add upcoming dates when you will be out of station or unavailable.
                  </p>
                </div>
                <Button
                  onClick={() => setNewHolidayModal(true)}
                  size="xs"
                  className="gap-1 rounded-lg bg-indigo-600 text-white"
                >
                  <FiPlus className="h-3.5 w-3.5" />
                  Block Date
                </Button>
              </div>

              <div className="space-y-3">
                {holidays.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-white/5 dark:bg-neutral-800/40"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {h.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Date: {h.date} •{" "}
                        <span className="font-medium text-indigo-600 dark:text-indigo-400">
                          {h.type}
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={() => handleRemoveHoliday(h.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* 7. SERVICE RADIUS */}
        {activeSection === "radius" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            {/* Slider & Radius Config */}
            <Card className="gap-6 rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <div>
                <h3 className="text-base font-bold">
                  How Far Are You Willing To Travel?
                </h3>
                <p className="text-xs text-slate-500">
                  ServiceHub matches jobs based on your current location or service hub center within this radius.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-slate-600 dark:text-neutral-400">
                      Selected Service Radius:
                    </span>
                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                      {travelRadiusKm} km
                    </span>
                  </div>

                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="1"
                    value={travelRadiusKm}
                    onChange={(e) => setTravelRadiusKm(parseInt(e.target.value))}
                    className="mt-3 w-full accent-indigo-600 cursor-pointer"
                  />

                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>5 km (Local vicinity)</span>
                    <span>25 km (City wide)</span>
                    <span>50 km (Greater NCR / Outer)</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-indigo-50/70 p-3.5 dark:bg-indigo-950/30">
                    <p className="font-semibold text-indigo-900 dark:text-indigo-200">
                      Avg. Commute Time
                    </p>
                    <p className="mt-1 text-base font-bold text-indigo-600 dark:text-indigo-400">
                      ~{(travelRadiusKm * 1.8).toFixed(0)} mins
                    </p>
                    <p className="text-[10px] text-slate-500">Normal city traffic</p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50/70 p-3.5 dark:bg-emerald-950/30">
                    <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                      Estimated Leads / Day
                    </p>
                    <p className="mt-1 text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {Math.round(8 + travelRadiusKm * 0.9)} leads
                    </p>
                    <p className="text-[10px] text-slate-500">High request density</p>
                  </div>
                </div>

                <Button
                  onClick={handleSaveRadius}
                  disabled={createCoverageMutation.isPending || updateCoverageMutation.isPending}
                  className="w-full rounded-xl bg-indigo-600 text-white"
                >
                  <FiSave className="mr-2 h-4 w-4" />
                  Save Radius Configuration
                </Button>
              </div>
            </Card>

            {/* Map-style visual representation */}
            <Card className="relative overflow-hidden rounded-3xl border-slate-200/80 bg-slate-900 p-6 text-white shadow-xl dark:border-white/10">
              <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />

              <div className="relative z-10 flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
                    Live Coverage Radar
                  </Badge>
                  <span className="text-xs font-mono text-slate-400">
                    GPS: 28.5700° N, 77.3200° E
                  </span>
                </div>

                {/* Radar visualization */}
                <div className="my-8 flex items-center justify-center">
                  <div className="relative flex h-56 w-56 items-center justify-center">
                    {/* Outer circle */}
                    <div className="absolute h-56 w-56 rounded-full border border-indigo-500/20 bg-indigo-500/5 animate-pulse" />
                    {/* Mid circle */}
                    <div className="absolute h-40 w-40 rounded-full border border-indigo-400/30 bg-indigo-500/10" />
                    {/* Inner circle */}
                    <div className="absolute h-24 w-24 rounded-full border border-indigo-400/50 bg-indigo-500/20" />

                    {/* Center Provider Pin */}
                    <div className="relative flex flex-col items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/50 text-white">
                        <FiNavigation className="h-5 w-5" />
                      </div>
                      <span className="mt-1 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-white">
                        Base: Sec 18
                      </span>
                    </div>

                    {/* Landmarks within radius */}
                    <span className="absolute top-4 right-10 rounded bg-emerald-500/30 px-1 text-[9px] text-emerald-300 border border-emerald-400/40">
                      Sec 62 (~12km)
                    </span>
                    <span className="absolute bottom-6 left-6 rounded bg-emerald-500/30 px-1 text-[9px] text-emerald-300 border border-emerald-400/40">
                      Greater Noida (~18km)
                    </span>
                    <span className="absolute top-12 left-8 rounded bg-emerald-500/30 px-1 text-[9px] text-emerald-300 border border-emerald-400/40">
                      Mayur Vihar (~8km)
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                  <p className="font-semibold text-slate-200">
                    Locality Coverage:
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Noida Sectors 1-137, Indirapuram, Vaishali, Vasundhara, Mayur Vihar Phase 1-3, and Greater Noida West (Gaur City).
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* MODAL: EDIT PROFILE */}
        <AnimatePresence>
          {editProfileModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <h3 className="text-base font-bold">Edit Business Profile</h3>
                  <button
                    onClick={() => setEditProfileModal(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Provider Full Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-neutral-300">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, phone: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-neutral-300">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, email: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Profile Bio & Description
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, bio: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-neutral-300">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        value={profileForm.experienceYears}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            experienceYears: parseInt(e.target.value) || 0,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-neutral-300">
                        Profile Photo URL
                      </label>
                      <input
                        type="text"
                        value={profileForm.avatar}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, avatar: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Base Location / Address
                    </label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, location: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setEditProfileModal(false)}
                    variant="ghost"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveProfile}
                    size="sm"
                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Save Changes
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL: ADD / EDIT SKILL */}
        <AnimatePresence>
          {skillModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <h3 className="text-base font-bold">
                    {skillModal.mode === "add" ? "Add Skill & Certificate" : "Edit Skill"}
                  </h3>
                  <button
                    onClick={() => setSkillModal(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Skill / Expertise Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Copper Pipe Brazing"
                      value={skillModal.data.name}
                      onChange={(e) =>
                        setSkillModal({
                          ...skillModal,
                          data: { ...skillModal.data, name: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Expertise Level
                    </label>
                    <select
                      value={skillModal.data.expertise}
                      onChange={(e) =>
                        setSkillModal({
                          ...skillModal,
                          data: {
                            ...skillModal.data,
                            expertise: e.target.value as any,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Expert">Expert</option>
                      <option value="Master Pro">Master Pro</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Certifications / Training Institute
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. NSDC Level 4, Daikin Certified"
                      value={skillModal.data.certifications}
                      onChange={(e) =>
                        setSkillModal({
                          ...skillModal,
                          data: { ...skillModal.data, certifications: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      value={skillModal.data.yearsExperience}
                      onChange={(e) =>
                        setSkillModal({
                          ...skillModal,
                          data: {
                            ...skillModal.data,
                            yearsExperience: parseInt(e.target.value) || 0,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setSkillModal(null)}
                    variant="ghost"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveSkill}
                    size="sm"
                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Save Skill
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL: ADD / EDIT PRICING */}
        <AnimatePresence>
          {pricingModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <h3 className="text-base font-bold">
                    {pricingModal.mode === "add" ? "Add Service Price" : "Edit Pricing"}
                  </h3>
                  <button
                    onClick={() => setPricingModal(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Service Category
                    </label>
                    <select
                      value={pricingModal.data.serviceCategory}
                      onChange={(e) =>
                        setPricingModal({
                          ...pricingModal,
                          data: {
                            ...pricingModal.data,
                            serviceCategory: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    >
                      {AVAILABLE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Service Item Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Split AC Deep Jet Cleaning"
                      value={pricingModal.data.serviceName}
                      onChange={(e) =>
                        setPricingModal({
                          ...pricingModal,
                          data: { ...pricingModal.data, serviceName: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-neutral-300">
                        Starting Price (₹)
                      </label>
                      <input
                        type="number"
                        value={pricingModal.data.startingPrice}
                        onChange={(e) =>
                          setPricingModal({
                            ...pricingModal,
                            data: {
                              ...pricingModal.data,
                              startingPrice: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-neutral-300">
                        Hourly Rate (₹ / hr)
                      </label>
                      <input
                        type="number"
                        placeholder="Optional"
                        value={pricingModal.data.hourlyPrice ?? ""}
                        onChange={(e) =>
                          setPricingModal({
                            ...pricingModal,
                            data: {
                              ...pricingModal.data,
                              hourlyPrice: e.target.value
                                ? parseFloat(e.target.value)
                                : null,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Additional Charges & Terms
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Material parts extra at MRP"
                      value={pricingModal.data.additionalCharges}
                      onChange={(e) =>
                        setPricingModal({
                          ...pricingModal,
                          data: {
                            ...pricingModal.data,
                            additionalCharges: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setPricingModal(null)}
                    variant="ghost"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSavePricing}
                    size="sm"
                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Save Rate
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL: ADD HOLIDAY */}
        <AnimatePresence>
          {newHolidayModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <h3 className="text-base font-bold">Block Date / Add Holiday</h3>
                  <button
                    onClick={() => setNewHolidayModal(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Reason / Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Festival / Personal Leave"
                      value={holidayForm.name}
                      onChange={(e) =>
                        setHolidayForm({ ...holidayForm, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Date
                    </label>
                    <input
                      type="date"
                      value={holidayForm.date}
                      onChange={(e) =>
                        setHolidayForm({ ...holidayForm, date: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Type
                    </label>
                    <select
                      value={holidayForm.type}
                      onChange={(e) =>
                        setHolidayForm({
                          ...holidayForm,
                          type: e.target.value as any,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option value="Personal Off">Personal Off</option>
                      <option value="Public Holiday">Public Holiday</option>
                      <option value="Maintenance">Maintenance & Servicing</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setNewHolidayModal(false)}
                    variant="ghost"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddHoliday}
                    size="sm"
                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Confirm Block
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
