"use client";

import { useState } from "react";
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
  kycDocuments?: KycDocument[];
}

interface ProfilePageProps {
  user?: UserProfile;
}

// ==================================================
// MOCK DATA (replace with real fetch/query)
// ==================================================

const MOCK_USER: UserProfile = {
  profileImage: "",
  firstName: "Ananya",
  lastName: "Deshmukh",
  username: "ananya.d",
  email: "ananya.deshmukh@example.com",
  emailVerified: true,
  phone: "+91 98765 43210",
  phoneVerified: false,
  role: "provider",
  accountStatus: "active",
  accountCreated: "12 Mar 2025",
  lastLogin: "11 Sep 2026, 9:42 PM",
  address: "B-204, Silver Oak Residency, Savedi Road, Ahilyanagar, Maharashtra 414003",
  kycDocuments: [
    {
      id: "doc-aadhaar",
      label: "Aadhaar Card",
      fileName: "aadhaar_front_back.pdf",
      status: "verified",
      uploadedOn: "14 Mar 2025",
    },
    {
      id: "doc-pan",
      label: "PAN Card",
      fileName: "pan_card.pdf",
      status: "verified",
      uploadedOn: "14 Mar 2025",
    },
    {
      id: "doc-address",
      label: "Address Proof",
      fileName: "electricity_bill.pdf",
      status: "pending",
      uploadedOn: "02 Sep 2026",
    },
    {
      id: "doc-cert",
      label: "Trade Certification",
      fileName: "electrician_license.pdf",
      status: "rejected",
      uploadedOn: "20 Aug 2026",
    },
  ],
};

// ==================================================
// SMALL HELPERS (kept local — not separate files)
// ==================================================

const fullName = (u: UserProfile) => `${u.firstName} ${u.lastName}`;

const initials = (u: UserProfile) =>
  `${u.firstName?.[0] ?? ""}${u.lastName?.[0] ?? ""}`.toUpperCase();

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

export default function ProfilePage({ user = MOCK_USER }: ProfilePageProps) {
  const [imgError, setImgError] = useState(false);
  const isProvider = user.role === "provider";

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
        <Button className="gap-2 bg-[#B8860B] text-white hover:bg-[#9C7209] dark:bg-[#E3B341] dark:text-neutral-900 dark:hover:bg-[#d1a437]">
          <FiEdit2 className="h-4 w-4" />
          Edit profile
        </Button>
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
                    >
                      <Image
                        src={user.profileImage}
                        alt={fullName(user)}
                        width={96}
                        height={96}
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    </AvatarImage>
                  ) : null}
                  <AvatarFallback className="bg-[#FBF3DE] text-lg font-semibold text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]">
                    {initials(user)}
                  </AvatarFallback>
                </Avatar>
                <button
                  aria-label="Change profile photo"
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-sm transition hover:text-[#B8860B] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                >
                  <FiCamera className="h-3.5 w-3.5" />
                </button>
              </div>

              <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-neutral-50">
                {fullName(user)}
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                @{user.username}
              </p>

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
                  <InfoRow icon={<FiMapPin className="h-4 w-4" />} label="Address" value={user.address} />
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
        </div>
      </div>
    </motion.div>
  );
}