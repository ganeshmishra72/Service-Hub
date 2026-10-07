"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiCheckCircle, FiArrowLeft, FiCalendar, FiUser, FiTool } from "react-icons/fi";
import { PROVIDERS } from "@/lib/providers-data";
import { SERVICES } from "@/lib/services-data";

function BookingConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const providerId = searchParams.get("provider") || "p1";
  const serviceId = searchParams.get("service") || "";

  const provider = PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0];
  const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 shadow-xl text-center"
      >
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 18 }}
          className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100"
        >
          <FiCheckCircle className="h-10 w-10 text-emerald-500" />
        </motion.div>

        <h1 className="mb-1 text-2xl font-bold text-neutral-900">Booking Confirmed!</h1>
        <p className="mb-6 text-sm text-neutral-500">
          Your service request has been sent to the provider.
        </p>

        {/* Provider + Service summary */}
        <div className="mb-6 space-y-3 rounded-2xl bg-neutral-50 p-4 text-left">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${provider.avatarBg} text-sm font-bold text-white`}>
              {provider.initials}
            </div>
            <div>
              <p className="text-xs text-neutral-400">Provider</p>
              <p className="font-semibold text-neutral-900">{provider.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF3DE] text-[#96730B]">
              <FiTool size={18} />
            </div>
            <div>
              <p className="text-xs text-neutral-400">Service</p>
              <p className="font-semibold text-neutral-900">{service.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FiCalendar size={18} />
            </div>
            <div>
              <p className="text-xs text-neutral-400">Estimated arrival</p>
              <p className="font-semibold text-neutral-900">{provider.available}</p>
            </div>
          </div>
        </div>

        {/* Booking ID */}
        <p className="mb-6 text-xs text-neutral-400">
          Booking ID: <span className="font-mono font-semibold text-neutral-700">SH-{Date.now().toString().slice(-6)}</span>
        </p>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/")}
          className="w-full rounded-xl bg-[#E3C56A] py-3.5 text-sm font-bold text-neutral-900 shadow-sm hover:bg-[#d8b857] transition-colors"
        >
          Back to Home
        </motion.button>

        <button
          onClick={() => router.back()}
          className="mt-3 flex items-center justify-center gap-1.5 w-full text-sm text-neutral-500 hover:text-neutral-700"
        >
          <FiArrowLeft size={13} /> Back to Provider
        </button>
      </motion.div>
    </div>
  );
}

export default function BookingConfirmPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
      <BookingConfirmContent />
    </Suspense>
  );
}
