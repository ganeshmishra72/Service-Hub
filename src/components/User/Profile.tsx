"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Image from "next/image";
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiEdit2,
  FiCamera,
  FiFileText,
  FiDownload,
  FiEye,
  FiAlertTriangle,
  FiUser,
  FiAtSign,
  FiShield,
  FiTrash2,
  FiLogOut,
  FiCpu,
} from "react-icons/fi";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Avatar,

  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { CustomerProfileResponseData } from "@/types/customer";
import type { AddressResponse } from "@/types/address";
import { useMyAddresses } from "@/hooks/AddressHooks";
import { useMyProfile, useUpdateProfile, useUploadProfileImage } from "@/hooks/customerHooks";
import { useAuthStore } from "@/store/AuthStore";
import { useAICreditUsageSummary, useCustomerAIAnalyses, useAIConversations } from "@/hooks/AIHooks";
import { useCustomerPayments, useCustomerInvoices } from "@/hooks/PaymentHooks";
import { downloadInvoicePdf } from "@/service/PaymentService";
import toast from "react-hot-toast";

 

// ==================================================
// TYPES
// ==================================================

type AccountStatus = "active" | "suspended" | "pending";
type KycStatus = "verified" | "pending" | "rejected";
type UserRole = "customer" | "provider";

interface KycDocument {
  id: string;
  label: string;
  fileName: string;
  status: KycStatus;
  uploadedOn: string;
}

interface UserProfile {
  profileImage: string;
  firstName: string;
  lastName: string;

  username: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
  role: UserRole;
  accountStatus: AccountStatus;
  accountCreated: string;
  lastLogin: string;
  address: string;
  bio: string;
  kycDocuments?: KycDocument[];
}

// Data that does NOT live in customer_profiles (comes from your auth/login state).
// Pass it from your auth store or decoded JWT.
interface AuthInfo {
  username?: string;
  email?: string;
  role?: UserRole;
  lastLogin?: string;
}

interface ProfilePageProps {
  authInfo?: AuthInfo;
}

// ==================================================
// SMALL HELPERS (kept local — not separate files)
// ==================================================

const fullName = (u: UserProfile) => `${u.firstName} ${u.lastName}`;


const initials = (u: UserProfile) =>
  `${u.firstName?.[0] ?? ""}${u.lastName?.[0] ?? ""}`.toUpperCase();

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

interface StoreAuthSnapshot {
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLoginAt: string | null;
}

// Map backend response + auth store + saved addresses -> the shape this UI uses
function toUserProfile(
  p: CustomerProfileResponseData,
  auth?: AuthInfo,
  storeAuth?: StoreAuthSnapshot,
  addresses: AddressResponse[] = []
): UserProfile {
  const email = p.email?.trim() || auth?.email || storeAuth?.email || "Not provided";
  const derivedUsername =
    p.username?.trim() ||
    auth?.username ||
    (email !== "Not provided" && email.includes("@") ? email.split("@")[0] : p.firstName || "Not provided");

  const emailVerified = Boolean(
    p.emailVerified ?? storeAuth?.emailVerified ?? (p.verificationStatus === "VERIFIED")
  );
  const phoneVerified = Boolean(p.phoneVerified ?? storeAuth?.phoneVerified ?? false);
  const accountStatus: AccountStatus =
    p.isActive === false || p.verificationStatus === "REJECTED"
      ? "suspended"
      : emailVerified || p.verificationStatus === "VERIFIED"
      ? "active"
      : "pending";

  const primaryAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const formattedAddress = primaryAddr
    ? [
        primaryAddr.addressLine1,
        primaryAddr.addressLine2,
        primaryAddr.city,
        primaryAddr.state,
        primaryAddr.pincode,
      ]
        .filter(Boolean)
        .join(", ")
    : "Not added yet";

  const lastLoginSource = p.lastLoginAt ?? storeAuth?.lastLoginAt ?? undefined;
  const normalizedRole = (auth?.role || storeAuth?.role?.toLowerCase() || "customer") as UserRole;

  return {
    profileImage: p.profileImageUrl ?? "",
    firstName: p.firstName || storeAuth?.firstName || "User",
    lastName: p.lastName || storeAuth?.lastName || "",
    username: derivedUsername,
    email,
    emailVerified,
    phone: p.phone?.trim() || "Not provided",
    phoneVerified,
    role: normalizedRole,
    accountStatus,
    accountCreated: formatDate(p.createdAt),
    lastLogin: lastLoginSource ? formatDate(lastLoginSource) : (auth?.lastLogin ?? "Current session"),
    address: formattedAddress,
    bio: p.bio ?? "",
    kycDocuments: [],
  };
}

function accountStatusStyle(status: AccountStatus) {
  switch (status) {
    case "active":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
    case "suspended":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";
  }
}

function kycStatusStyle(status: KycStatus) {
  switch (status) {
    case "verified":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
    case "rejected":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";

  }
}

function kycStatusIcon(status: KycStatus) {
  if (status === "verified") return <FiCheckCircle className="h-3.5 w-3.5" />;
  if (status === "pending") return <FiClock className="h-3.5 w-3.5" />;
  return <FiAlertTriangle className="h-3.5 w-3.5" />;
}

// Verified / unverified pill for email & phone
function VerificationPill({ verified }: { verified: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${
        verified
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
          : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
      }`}
    >
      {verified ? (
        <FiCheckCircle className="h-3 w-3" />
      ) : (
        <FiXCircle className="h-3 w-3" />
      )}
      {verified ? "Verified" : "Not verified"}
    </span>
  );
}

// A single label/value row used across the info sections
function InfoRow({
  icon,

  label,
  value,
  trailing,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {label}
          </p>
          <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
            {value}
          </p>
        </div>
      </div>
      {trailing && <div className="flex-none pt-0.5">{trailing}</div>}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#B8860B] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";


const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: i * 0.06, ease: "easeOut" as const },
  }),
};

// ==================================================
// MAIN COMPONENT
// ==================================================

export default function ProfilePage({ authInfo }: ProfilePageProps) {
  const router = useRouter();
  const [imgError, setImgError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ---- data + mutations ----
  const { data: profile, isLoading, isError } = useMyProfile();
  const { data: addresses = [] } = useMyAddresses();
  const updateMutation = useUpdateProfile();
  const uploadMutation = useUploadProfileImage();
  const { data: creditSummary } = useAICreditUsageSummary();
  const { data: aiDiagnoses } = useCustomerAIAnalyses(profile?.userId);
  const { data: aiConversations } = useAIConversations();
  const { data: customerPayments = [] } = useCustomerPayments();
  const { data: customerInvoices = [] } = useCustomerInvoices();

  // ---- edit form state ----
  const [editing, setEditing] = useState(false);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const authEmail = useAuthStore((state) => state.email);
  const authFirstName = useAuthStore((state) => state.firstName);
  const authLastName = useAuthStore((state) => state.lastName);
  const authEmailVerified = useAuthStore((state) => state.emailVerified);
  const authPhoneVerified = useAuthStore((state) => state.phoneVerified);
  const authLastLoginAt = useAuthStore((state) => state.lastLoginAt);
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (role === "PROVIDER") {
      router.replace("/provider");
    }
  }, [isAuthenticated, role, router]);

  const handleLogout = () => {
  useAuthStore.getState().logout();
  router.replace("/login");
};
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    bio: "",
  });


  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-neutral-500">
        Loading profile...
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-rose-600">
        Could not load your profile. Please try again.
      </div>
    );
  }

  const user = toUserProfile(
    profile,
    authInfo,
    {
      email: authEmail,
      firstName: authFirstName,
      lastName: authLastName,
      role,
      emailVerified: authEmailVerified,
      phoneVerified: authPhoneVerified,
      lastLoginAt: authLastLoginAt,
    },
    addresses
  );
  const isProvider = user.role === "provider";

  // ---- handlers ----
  const startEdit = () => {
    setForm({
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      phone: profile.phone ?? "",
      bio: profile.bio ?? "",
    });
    setEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(form, {
      onSuccess: () => setEditing(false),
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError(false);
    uploadMutation.mutate({ file });
    e.target.value = "";
  };

  // const handleDelete = () => {
  //   const ok = window.confirm(
  //     "Delete your account permanently? This cannot be undone."
  //   );
  //   if (!ok) return;
  //   deleteMutation.mutate(undefined, {
  //     onSuccess: () => {
  //       // clear your stored token here, e.g. localStorage.removeItem("token")
  //       router.replace("/login");
  //     },
  //   });
  // };

  return (
    <motion.div
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8"
    >

      {/* Page header */}
      <motion.div
        custom={0}
        variants={fadeUp}
        className="mb-6 flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            Profile
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Your account details and verification status
          </p>
        </div>
       <div className="flex flex-wrap items-center gap-2">
  <Button
    variant="outline"
    onClick={() => router.push("/")}
    className="gap-2"
  >
    Home
  </Button>

  <Button
    variant="outline"
    onClick={handleLogout}
    className="gap-2 border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-400"
  >
    <FiLogOut className="h-4 w-4" />
    Logout
  </Button>

  <Button
    onClick={editing ? () => setEditing(false) : startEdit}
    className="gap-2 bg-[#B8860B] text-white hover:bg-[#9C7209] dark:bg-[#E3B341] dark:text-neutral-900 dark:hover:bg-[#d1a437]"
  >
    <FiEdit2 className="h-4 w-4" />
    {editing ? "Cancel" : "Edit profile"}
  </Button>
</div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT: identity card */}
        <motion.div custom={1} variants={fadeUp}>
          <Card className="overflow-hidden border-neutral-200 dark:border-neutral-800">
            <div className="h-20 w-full bg-gradient-to-r from-[#B8860B] via-[#D4A828] to-[#E3C56A]" />
            <CardContent className="-mt-10 flex flex-col items-center px-6 pb-6 text-center">
              <div className="relative">
                <Avatar className="h-24 w-24 border-4 border-white shadow-sm dark:border-neutral-950">
                 {user.profileImage && !imgError ? (
  <AvatarImage
    src={user.profileImage}
    alt={fullName(user)}
    onError={() => setImgError(true)}
  />
) : null}
                  <AvatarFallback className="bg-[#FBF3DE] text-lg font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                    {initials(user)}
                  </AvatarFallback>
                </Avatar>

                {/* hidden file input, triggered by the camera button */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                <button
                  aria-label="Change profile photo"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadMutation.isPending}
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-sm transition hover:text-[#B8860B] disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"

                >
                  <FiCamera className="h-3.5 w-3.5" />
                </button>
              </div>

              <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-neutral-50">
                {fullName(user)}
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                @{user.firstName}
              </p>
              {uploadMutation.isPending && (
                <p className="mt-1 text-xs text-neutral-500">Uploading image...</p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <Badge
                  variant="outline"
                  className="border-[#E3C56A] bg-[#FBF3DE] capitalize text-[#7A5D08] dark:border-[#B8860B]/30 dark:bg-[#B8860B]/10 dark:text-[#E3B341]"
                >
                  {user.role}
                </Badge>
                <Badge
                  variant="outline"
                  className={`capitalize ${accountStatusStyle(user.accountStatus)}`}
                >
                  {user.accountStatus}
                </Badge>
              </div>

              <Separator className="my-5" />


              <div className="w-full space-y-3 text-left">
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <FiCalendar className="h-3.5 w-3.5 flex-none" />
                  <span>Member since {user.accountCreated}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <FiClock className="h-3.5 w-3.5 flex-none" />
                  <span>Last login {user.lastLogin}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          
        </motion.div>

        {/* RIGHT: detail sections */}
        <div className="space-y-6 lg:col-span-2">
          {/* Edit form (shown only while editing) */}
          {editing && (
            <motion.div custom={1} variants={fadeUp}>
              <Card className="border-[#E3C56A] dark:border-[#B8860B]/40">
                <CardContent className="space-y-4 p-6">
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    Edit profile
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-neutral-500">First name</label>
                      <input
                        className={inputClass}
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      />

                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-neutral-500">Last name</label>
                      <input
                        className={inputClass}
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-neutral-500">Phone</label>
                      <input
                        className={inputClass}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-neutral-500">Bio</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                    <Button

                      onClick={handleSave}
                      disabled={updateMutation.isPending}
                      className="bg-[#B8860B] text-white hover:bg-[#9C7209]"
                    >
                      {updateMutation.isPending ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Personal information */}
          <motion.div custom={2} variants={fadeUp}>
            <Card className="border-neutral-200 dark:border-neutral-800">
              <CardContent className="p-6">
                <h3 className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Personal information
                </h3>
                <p className="mb-2 text-xs text-neutral-500 dark:text-neutral-400">
                  Your basic profile details
                </p>
                <Separator />
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  <InfoRow icon={<FiUser className="h-4 w-4" />} label="First name" value={user.firstName} />
                  <InfoRow icon={<FiUser className="h-4 w-4" />} label="Last name" value={user.lastName} />
                  <InfoRow icon={<FiAtSign className="h-4 w-4" />} label="Username" value={`@${user.username}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>


          {/* Contact information */}
          <motion.div custom={3} variants={fadeUp}>
            <Card className="border-neutral-200 dark:border-neutral-800">
              <CardContent className="p-6">
                <h3 className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Contact information
                </h3>
                <p className="mb-2 text-xs text-neutral-500 dark:text-neutral-400">
                  How we reach you
                </p>
                <Separator />
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  <InfoRow
                    icon={<FiMail className="h-4 w-4" />}
                    label="Email address"
                    value={user.email}
                    trailing={<VerificationPill verified={user.emailVerified} />}
                  />
                  <InfoRow
                    icon={<FiPhone className="h-4 w-4" />}
                    label="Phone number"
                    value={user.phone}
                    trailing={<VerificationPill verified={user.phoneVerified} />}
                  />
                  <InfoRow
                    icon={<FiMapPin className="h-4 w-4" />}
                    label="Address"
                    value={user.address}
                    trailing={
                      <Link
                        href="/location"
                        className="text-xs font-medium text-[#1F5C4E] hover:underline dark:text-[#C89B3C]"
                      >
                        {addresses.length > 0 ? "Change" : "Add address"}
                      </Link>
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Account details */}
          <motion.div custom={4} variants={fadeUp}>

            <Card className="border-neutral-200 dark:border-neutral-800">
              <CardContent className="p-6">
                <h3 className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Account details
                </h3>
                <p className="mb-2 text-xs text-neutral-500 dark:text-neutral-400">
                  Status and activity on your account
                </p>
                <Separator />
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  <InfoRow
                    icon={<FiShield className="h-4 w-4" />}
                    label="Account status"
                    value={user.accountStatus[0].toUpperCase() + user.accountStatus.slice(1)}
                  />
                  <InfoRow icon={<FiCalendar className="h-4 w-4" />} label="Account created" value={user.accountCreated} />
                  <InfoRow icon={<FiClock className="h-4 w-4" />} label="Last login" value={user.lastLogin} />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Usage & Credits Section */}
          <motion.div custom={5} variants={fadeUp}>
            <Card className="border-neutral-200 dark:border-neutral-800">
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#FBF3DE] dark:bg-[#B8860B]/20 border border-[#E3C56A]/40 text-[#B8860B] dark:text-[#E3B341] flex items-center justify-center">
                      <FiCpu size={16} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        AI Credits & Diagnostics Usage
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Customer AI allocation for photo diagnosis and conversational support
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FBF3DE] dark:bg-[#B8860B]/20 text-[#96730B] dark:text-[#E3B341] border border-[#E3C56A]/40">
                    {creditSummary?.balance?.remainingCredits ?? 500} / {creditSummary?.balance?.totalCredits ?? 500} Credits
                  </span>
                </div>

                <Separator className="my-4" />

                {/* Credit balance visual gauge */}
                <div className="mb-6 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-neutral-500 font-medium">Free Allocation Balance</span>
                    <span className="font-bold text-neutral-900 dark:text-neutral-100">
                      {Math.round(((creditSummary?.balance?.remainingCredits ?? 500) / (creditSummary?.balance?.totalCredits ?? 500)) * 100)}% Available
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(0, Math.min(100, Math.round(((creditSummary?.balance?.remainingCredits ?? 500) / (creditSummary?.balance?.totalCredits ?? 500)) * 100)))}%`,
                      }}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
                      <span className="text-[10px] text-neutral-400 block uppercase font-medium">Initial Grant</span>
                      <strong className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                        {creditSummary?.balance?.totalCredits ?? 500}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
                      <span className="text-[10px] text-neutral-400 block uppercase font-medium">Credits Used</span>
                      <strong className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {creditSummary?.balance?.usedCredits ?? 0}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
                      <span className="text-[10px] text-neutral-400 block uppercase font-medium">Remaining</span>
                      <strong className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {creditSummary?.balance?.remainingCredits ?? 500}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* AI Activity Breakdown */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Recent AI Credit Transactions
                  </h4>
                  {creditSummary?.recentTransactions && creditSummary.recentTransactions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="text-[11px] text-neutral-400 border-b border-neutral-100 dark:border-neutral-800">
                          <tr>
                            <th className="py-2">Date</th>
                            <th className="py-2">Activity</th>
                            <th className="py-2">Type</th>
                            <th className="py-2 text-right">Amount</th>
                            <th className="py-2 text-right">Balance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {creditSummary.recentTransactions.slice(0, 5).map((tx) => (
                            <tr key={tx.id} className="py-2">
                              <td className="py-2 text-neutral-500">
                                {new Date(tx.createdAt).toLocaleDateString()}
                              </td>
                              <td className="py-2 text-neutral-800 dark:text-neutral-200 font-medium truncate max-w-[180px]">
                                {tx.description || tx.actionType}
                              </td>
                              <td className="py-2">
                                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                                  {tx.actionType}
                                </span>
                              </td>
                              <td className={`py-2 text-right font-bold ${tx.actionType === 'INITIAL_GRANT' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {tx.actionType === 'INITIAL_GRANT' ? `+${tx.amount}` : `-${tx.amount}`} C
                              </td>
                              <td className="py-2 text-right font-medium text-neutral-700 dark:text-neutral-300">
                                {tx.remainingBalanceAfter}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-400 py-3">No credit transactions recorded yet.</p>
                  )}

                  {/* Past AI Diagnoses */}
                  {aiDiagnoses && aiDiagnoses.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
                        Recent AI Household Diagnoses
                      </h4>
                      <div className="space-y-2">
                        {aiDiagnoses.slice(0, 3).map((diag) => (
                          <div
                            key={diag.id}
                            className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                                {diag.predictedProblem}
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                Service: {diag.recommendedServiceName} &middot; Severity: {diag.severity}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/30">
                              {Math.round((diag.confidence || 0.85) * 100)}% Confidence
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Past AI Conversations */}
                  {aiConversations && aiConversations.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
                        Recent AI Chat Conversations
                      </h4>
                      <div className="space-y-2">
                        {aiConversations.slice(0, 3).map((conv) => (
                          <div
                            key={conv.id}
                            className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-neutral-900 dark:text-neutral-100 truncate max-w-[200px]">
                                {conv.title || 'General Chat'}
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                {conv.message_count} messages &middot; {new Date(conv.updated_at).toLocaleDateString()}
                              </p>
                            </div>
                            <span className="text-[10px] font-medium text-neutral-500">
                              Archived
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Payments & Invoices History */}
          <motion.div custom={4.5} variants={fadeUp}>
            <Card className="border-neutral-200 dark:border-neutral-800">
              <CardContent className="p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                      Payments & Invoices
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Your verified payment receipts and downloadable PDF tax invoices
                    </p>
                  </div>
                  <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                    {customerInvoices.length} Invoices
                  </Badge>
                </div>
                <Separator className="mb-4" />

                {customerPayments.length === 0 && customerInvoices.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-3 text-center">
                    No payment transactions or invoices recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {customerInvoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/40"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                            {inv.invoiceNumber} · ₹{Number(inv.finalAmount).toLocaleString("en-IN")}
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            {inv.serviceName || `Booking ${inv.bookingId.slice(0, 8)}`} · {inv.paymentMethod} ·{" "}
                            <span className="font-semibold text-emerald-600">{inv.paymentStatus}</span>
                          </p>
                        </div>
                        <button
                          onClick={async () => {
                            try {
                              await downloadInvoicePdf(inv.id, `${inv.invoiceNumber}.pdf`);
                              toast.success(`Downloaded ${inv.invoiceNumber}.pdf`);
                            } catch {
                              toast.error("Failed to download PDF invoice");
                            }
                          }}
                          className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          <FiDownload className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* KYC documents — providers only */}
          {isProvider && (
            <motion.div custom={5} variants={fadeUp}>
              <Card className="border-neutral-200 dark:border-neutral-800">
                <CardContent className="p-6">
                  <div className="mb-1 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                      KYC documents
                    </h3>
                    <Badge

                      variant="outline"
                      className="border-[#E3C56A] bg-[#FBF3DE] text-[#7A5D08] dark:border-[#B8860B]/30 dark:bg-[#B8860B]/10 dark:text-[#E3B341]"
                    >
                      Provider verification
                    </Badge>
                  </div>
                  <p className="mb-2 text-xs text-neutral-500 dark:text-neutral-400">
                    Documents submitted for identity and service verification
                  </p>
                  <Separator className="mb-2" />

                  <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {(user.kycDocuments ?? []).map((doc) => (
                      <li
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/15 dark:text-[#E3B341]">
                            <FiFileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                              {doc.label}
                            </p>
                            <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                              {doc.fileName} · Uploaded {doc.uploadedOn}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-none items-center gap-2">

                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${kycStatusStyle(
                              doc.status
                            )}`}
                          >
                            {kycStatusIcon(doc.status)}
                            {doc.status}
                          </span>
                          <button
                            aria-label={`View ${doc.label}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                          >
                            <FiEye className="h-4 w-4" />
                          </button>
                          <button
                            aria-label={`Download ${doc.label}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                          >
                            <FiDownload className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Danger zone: delete account */}
          <motion.div custom={6} variants={fadeUp}>
            <Card className="border-rose-200 dark:border-rose-500/30">

              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-6">
                <div>
                  <h3 className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                    Delete account
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Permanently remove your account and profile data.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-400"
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                  Request Account Deletion
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}