"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  FiStar,
  FiShield,
  FiMapPin,
  FiClock,
  FiChevronRight,
  FiUser,
  FiCheckCircle,
} from "react-icons/fi";

const MOCK_PROVIDERS = [
  {
    id: "p1",
    name: "Rajesh Kumar",
    specialty: "AC & Appliance Expert",
    rating: 4.9,
    reviews: 312,
    distance: "1.2 km",
    price: "₹399",
    badge: "Top Rated",
    badgeColor: "bg-amber-100 text-amber-700",
    available: "Available now",
    verified: true,
    jobs: 840,
  },
  {
    id: "p2",
    name: "Kiran Thakur",
    specialty: "HVAC Certified Technician",
    rating: 4.9,
    reviews: 198,
    distance: "0.9 km",
    price: "₹449",
    badge: "Nearby",
    badgeColor: "bg-emerald-100 text-emerald-700",
    available: "Available now",
    verified: true,
    jobs: 620,
  },
  {
    id: "p3",
    name: "Sunita Marathe",
    specialty: "Home Appliance Specialist",
    rating: 4.7,
    reviews: 154,
    distance: "2.8 km",
    price: "₹379",
    badge: "Best Value",
    badgeColor: "bg-blue-100 text-blue-700",
    available: "In 30 min",
    verified: true,
    jobs: 410,
  },
  {
    id: "p4",
    name: "Amit Pawar",
    specialty: "Multi-Service Technician",
    rating: 4.8,
    reviews: 276,
    distance: "3.5 km",
    price: "₹429",
    badge: "Experienced",
    badgeColor: "bg-violet-100 text-violet-700",
    available: "In 1 hr",
    verified: true,
    jobs: 720,
  },
  {
    id: "p5",
    name: "Priya Salvi",
    specialty: "Electrical & AC Repair",
    rating: 4.6,
    reviews: 89,
    distance: "4.1 km",
    price: "₹359",
    badge: "New",
    badgeColor: "bg-neutral-100 text-neutral-600",
    available: "Tomorrow",
    verified: false,
    jobs: 130,
  },
];

function ProviderListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "";

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* ── Header ── */}
      <div className="sticky top-0 z-20 border-b border-neutral-200 bg-white px-4 py-4 shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-neutral-400">Provider Discovery</p>
            <h1 className="text-lg font-bold text-neutral-900">
              {MOCK_PROVIDERS.length} Providers Found
            </h1>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <FiMapPin size={11} />
            Pune, MH
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 pb-28">
        {/* Sort/filter bar */}
        <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1">
          {["Best Match", "Nearest", "Lowest Price", "Top Rated", "Available Now"].map(
            (f, i) => (
              <button
                key={f}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  i === 0
                    ? "border-[#E3C56A] bg-[#E3C56A] text-neutral-900"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"
                }`}
              >
                {f}
              </button>
            )
          )}
        </div>

        {/* Provider cards */}
        <div className="space-y-4">
          {MOCK_PROVIDERS.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4, ease: "easeOut" }}
              onClick={() =>
                router.push(
                  `/request/providers/${p.id}?service=${serviceId}`
                )
              }
              className="cursor-pointer rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition-all hover:border-[#E3C56A] hover:shadow-md active:scale-[0.99]"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBF3DE] text-[#96730B]">
                    <FiUser size={26} />
                  </div>
                  {p.verified && (
                    <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 shadow">
                      <FiCheckCircle size={11} className="fill-white text-white" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-neutral-900">{p.name}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${p.badgeColor}`}>
                      {p.badge}
                    </span>
                  </div>
                  <p className="mb-2 text-xs text-neutral-500">{p.specialty}</p>

                  <div className="flex flex-wrap gap-3 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      <FiStar size={11} className="fill-amber-400 text-amber-400" />
                      <strong className="text-neutral-800">{p.rating}</strong>
                      ({p.reviews})
                    </span>
                    <span className="flex items-center gap-1">
                      <FiMapPin size={11} />
                      {p.distance}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiShield size={11} />
                      {p.jobs} jobs
                    </span>
                    <span
                      className={`flex items-center gap-1 font-medium ${
                        p.available === "Available now"
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      <FiClock size={11} />
                      {p.available}
                    </span>
                  </div>
                </div>

                {/* Price + arrow */}
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-base font-bold text-[#96730B]">{p.price}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/request/providers/${p.id}?service=${serviceId}`);
                    }}
                    className="flex items-center gap-1 rounded-xl bg-[#E3C56A] px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-sm hover:bg-[#d4b55e]"
                  >
                    View
                    <FiChevronRight size={13} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProviderListPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
      <ProviderListContent />
    </Suspense>
  );
}
