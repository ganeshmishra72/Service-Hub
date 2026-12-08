"use client";

import { useState, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useQueries } from "@tanstack/react-query";
import {
  FiMapPin,
  FiList,
  FiStar,
  FiClock,
  FiChevronRight,
  FiShield,
  FiX,
} from "react-icons/fi";
import { readFunnelParams, withFunnelParams, isUuid } from "@/lib/funnel-params";
import { useMyAddresses } from "@/hooks/AddressHooks";
import { useHasValidAuthSession } from "@/lib/auth-session";
import { useNearbyProviders } from "@/hooks/MatchingHooks";
import { useServices } from "@/hooks/ServiceHook";
import { getProviderProfileById } from "@/service/ProviderService";
import { getProviderRating } from "@/service/ReviewService";
import { OpenStreetMap, MapMarker } from "@/components/Map/OpenStreetMap";

interface MapRow {
  providerId: string;
  name: string;
  verified: boolean;
  available: boolean;
  rating: number;
  reviews: number;
  distanceKm: number;
  etaMinutes: number;
  priceFrom: number;
}

function ProvidersMapContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = useMemo(() => readFunnelParams(searchParams), [searchParams]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const hasValidSession = useHasValidAuthSession();
  const addressesQuery = useMyAddresses();
  const address = useMemo(
    () => (addressesQuery.data ?? []).find((a) => a.id === funnel.address) ?? null,
    [addressesQuery.data, funnel.address]
  );
  const nearbyQuery = useNearbyProviders(
    isUuid(funnel.service) && address?.latitude != null && address?.longitude != null
      ? { latitude: address.latitude, longitude: address.longitude, serviceId: funnel.service }
      : null
  );
  const nearby = useMemo(() => nearbyQuery.data?.providers ?? [], [nearbyQuery.data]);

  const profileQueries = useQueries({
    queries: nearby.map((n) => ({
      queryKey: ["providers", n.providerId],
      queryFn: () => getProviderProfileById(n.providerId),
      enabled: hasValidSession && !!n.providerId,
      staleTime: 60_000,
    })),
  });
  const ratingQueries = useQueries({
    queries: nearby.map((n) => ({
      queryKey: ["reviews", "provider", n.providerId, "rating"],
      queryFn: () => getProviderRating(n.providerId),
      enabled: !!n.providerId,
      staleTime: 60_000,
    })),
  });

  const servicesQuery = useServices();
  const priceFrom = useMemo(() => {
    const list = Array.isArray(servicesQuery.data) ? servicesQuery.data : [];
    return Number(list.find((s) => String(s.id) === funnel.service)?.basePrice ?? 0);
  }, [servicesQuery.data, funnel.service]);

  const rows: MapRow[] = useMemo(
    () =>
      nearby.map((n, i) => {
        const profile = profileQueries[i]?.data;
        const rating = ratingQueries[i]?.data;
        return {
          providerId: n.providerId,
          name: profile
            ? `${profile.firstName} ${profile.lastName}`.trim() || `Provider ${n.providerId.slice(0, 8)}`
            : `Provider ${n.providerId.slice(0, 8)}`,
          verified: profile?.verificationStatus === "VERIFIED",
          available: !!profile?.availability,
          rating: rating ? Number(rating.averageRating.toFixed(1)) : 0,
          reviews: rating ? Number(rating.totalReviews) : 0,
          distanceKm: n.distanceKm,
          etaMinutes: n.estimatedArrivalMinutes,
          priceFrom,
        };
      }),
    [nearby, profileQueries, ratingQueries, priceFrom]
  );

  const selected = rows.find((r) => r.providerId === selectedId) ?? null;

  const handleSelect = (providerId: string) => {
    router.push(withFunnelParams(`/request/providers/${providerId}`, funnel));
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-neutral-50">
      {/* Top Bar */}
      <div className="relative z-30 flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 shadow-sm">
        <div>
          <p className="text-[11px] text-neutral-400">Provider Discovery · Map View</p>
          <h1 className="text-base font-bold text-neutral-900">
            {rows.length} providers nearby
          </h1>
        </div>
        <div className="flex items-center rounded-xl border border-neutral-200 bg-neutral-100 p-1">
          <button
            onClick={() => router.push(withFunnelParams("/request/providers/list", funnel))}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-sm bg-white"
          >
            <FiList size={13} /> List
          </button>
          <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-500">
            <FiMapPin size={13} /> Map
          </button>
        </div>
      </div>

      {/* Interactive OpenStreetMap */}
      <div className="z-20 mx-3 mt-3 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {address?.latitude != null && address?.longitude != null ? (
          <OpenStreetMap
            centerLat={address.latitude}
            centerLng={address.longitude}
            zoom={13}
            markers={[
              {
                id: "customer-location",
                lat: address.latitude,
                lng: address.longitude,
                title: "Your Location",
                subtitle: address.addressLine1 || "Selected Address",
                isCustomer: true,
              },
              ...nearby
                .filter((n) => n.latitude != null && n.longitude != null)
                .map((n) => {
                  const row = rows.find((r) => r.providerId === n.providerId);
                  return {
                    id: n.providerId,
                    lat: n.latitude as number,
                    lng: n.longitude as number,
                    title: row?.name || `Provider ${n.providerId.slice(0, 8)}`,
                    subtitle: `${n.distanceKm.toFixed(1)} km · ETA ${n.estimatedArrivalMinutes} min`,
                    isCustomer: false,
                  };
                }),
            ]}
            onMarkerClick={(id) => {
              if (id !== "customer-location") {
                setSelectedId(id);
              }
            }}
            className="h-64 w-full"
          />
        ) : (
          <div className="flex h-64 flex-col items-center justify-center bg-neutral-50 p-6 text-center">
            <FiMapPin className="mb-2 h-7 w-7 text-[#B8860B]" />
            <p className="text-sm font-semibold text-neutral-900">
              {addressesQuery.isLoading ? "Loading address coordinates..." : "Address coordinates missing"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-neutral-500">
              Select or detect an address with real GPS coordinates so nearby providers can be located accurately.
            </p>
            <button
              onClick={() => router.push(`/request/select-address?service=${funnel.service}`)}
              className="mt-3 rounded-xl bg-[#B8860B] px-4 py-2 text-xs font-semibold text-white"
            >
              Update Address Location
            </button>
          </div>
        )}
      </div>

      {/* Provider list (live nearby results) */}
      <div className="relative flex-1 overflow-y-auto p-3 space-y-2">
        {(nearbyQuery.isLoading || addressesQuery.isLoading) && (
          <div className="space-y-2" aria-label="Searching providers">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="h-4 w-1/3 rounded bg-neutral-200" />
              </div>
            ))}
          </div>
        )}
        {!nearbyQuery.isLoading && rows.length === 0 && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
            <p className="font-bold text-neutral-900">No nearby providers</p>
            <p className="mt-1 text-xs text-neutral-500">Try a different address or service.</p>
          </div>
        )}
        {rows.map((p) => (
          <motion.button
            key={p.providerId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelectedId(selectedId === p.providerId ? null : p.providerId)}
            className={`flex w-full items-center gap-2 rounded-2xl border bg-white px-3 py-2.5 text-left shadow-sm transition-all ${
              selectedId === p.providerId ? "border-[#E3C56A]" : "border-neutral-200"
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#E3C56A] to-[#B8860B] text-xs font-bold text-white">
              {p.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-neutral-900 truncate">
                {p.name} {p.verified && <FiShield className="inline h-3 w-3 text-blue-500" />}
              </p>
              <p className="text-[10px] text-neutral-400">
                {p.distanceKm.toFixed(1)} km · ETA {p.etaMinutes} min · ₹{p.priceFrom}
              </p>
            </div>
            <FiChevronRight size={14} className="text-neutral-400" />
          </motion.button>
        ))}
      </div>

      {/* Selected provider bottom sheet (live data) */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            className="rounded-t-3xl border-t border-neutral-200 bg-white shadow-[0_-8px_32px_rgba(0,0,0,0.15)]"
          >
            <div className="px-5 pb-6 pt-3">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E3C56A] to-[#B8860B] text-lg font-bold text-white shadow-md">
                  {selected.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-neutral-900">{selected.name}</h3>
                    {selected.verified && (
                      <span className="flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                        <FiShield size={9} /> Verified
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      <FiStar size={11} className="fill-amber-400 text-amber-400" />
                      <strong className="text-neutral-800">{selected.reviews > 0 ? selected.rating : "New"}</strong>
                      &nbsp;({selected.reviews} reviews)
                    </span>
                    <span className="flex items-center gap-1">
                      <FiMapPin size={11} /> {selected.distanceKm.toFixed(1)} km
                    </span>
                    <span className={`flex items-center gap-1 font-medium ${selected.available ? "text-green-600" : ""}`}>
                      <FiClock size={11} /> {selected.available ? "Available now" : "Busy"}
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedId(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200" aria-label="Close">
                  <FiX size={15} />
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-[10px] text-neutral-400">Starting from</p>
                  <p className="text-xl font-bold text-[#96730B]">₹{selected.priceFrom}</p>
                </div>
                <button
                  onClick={() => handleSelect(selected.providerId)}
                  className="flex items-center gap-2 rounded-xl bg-[#E3C56A] px-5 py-3 text-sm font-bold text-neutral-900 shadow-sm hover:bg-[#d8b857] active:scale-95 transition-all"
                >
                  Select Provider <FiChevronRight size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProvidersMapPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-neutral-50"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E3C56A]/30 border-t-[#E3C56A]" /></div>}>
      <ProvidersMapContent />
    </Suspense>
  );
}
