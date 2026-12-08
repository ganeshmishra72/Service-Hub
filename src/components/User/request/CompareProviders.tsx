"use client";

import React, { useState, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useQueries } from "@tanstack/react-query";
import { FiStar, FiMapPin, FiCheckCircle, FiXCircle, FiAward } from "react-icons/fi";
import { FlowHeader } from "./FlowHeader";
import { readFunnelParams, withFunnelParams, isUuid } from "@/lib/funnel-params";
import { useMyAddresses } from "@/hooks/AddressHooks";
import { useHasValidAuthSession } from "@/lib/auth-session";
import { useNearbyProviders } from "@/hooks/MatchingHooks";
import { useServices } from "@/hooks/ServiceHook";
import { getProviderProfileById } from "@/service/ProviderService";
import { getProviderRating } from "@/service/ReviewService";

interface ComparedProvider {
  id: string;
  name: string;
  initials: string;
  verified: boolean;
  available: boolean;
  rating: number;
  reviews: number;
  priceFrom: number;
  distanceKm: number;
  matchScore: number;
  rank: number;
  etaMinutes: number;
  badge: string;
}

function CompareProvidersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const funnel = React.useMemo(() => readFunnelParams(searchParams), [searchParams]);
  const serviceId = funnel.service || "ac-service";
  const urlIds = searchParams.get("ids");

  // URL selected ids
  const selectedUrlIds = urlIds ? urlIds.split(",").filter(Boolean) : [];

  // State for picker (local state before applying)
  const [selectedIds, setSelectedIds] = useState<string[]>(selectedUrlIds);

  // Real discovery chain (same as the provider list): address -> nearby -> profiles -> ratings.
  const hasValidSession = useHasValidAuthSession();
  const addressesQuery = useMyAddresses();
  const selectedAddress = useMemo(
    () => (addressesQuery.data ?? []).find((a) => a.id === funnel.address) ?? null,
    [addressesQuery.data, funnel.address]
  );
  const coords =
    selectedAddress?.latitude != null && selectedAddress?.longitude != null
      ? { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude }
      : null;

  const nearbyQuery = useNearbyProviders(
    isUuid(funnel.service) && coords
      ? { latitude: coords.latitude, longitude: coords.longitude, serviceId: funnel.service }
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
  const servicePrice = useMemo(() => {
    const list = Array.isArray(servicesQuery.data) ? servicesQuery.data : [];
    const svc = list.find((s) => String(s.id) === funnel.service);
    return Number(svc?.basePrice ?? 0);
  }, [servicesQuery.data, funnel.service]);

  const candidates: ComparedProvider[] = useMemo(
    () =>
      nearby.map((n, i) => {
        const profile = profileQueries[i]?.data;
        const rating = ratingQueries[i]?.data;
        const name = profile
          ? `${profile.firstName} ${profile.lastName}`.trim() || `Provider ${n.providerId.slice(0, 8)}`
          : `Provider ${n.providerId.slice(0, 8)}`;
        const verified = profile?.verificationStatus === "VERIFIED";
        return {
          id: n.providerId,
          name,
          initials: name.split(" ").map((w) => w.charAt(0)).join("").slice(0, 2).toUpperCase(),
          verified,
          available: !!profile?.availability,
          rating: rating ? Number(rating.averageRating.toFixed(1)) : 0,
          reviews: rating ? Number(rating.totalReviews) : 0,
          priceFrom: servicePrice,
          distanceKm: n.distanceKm,
          matchScore: n.matchScore,
          rank: n.rank,
          etaMinutes: n.estimatedArrivalMinutes,
          badge: verified ? "Verified" : "Unverified",
        };
      }),
    [nearby, profileQueries, ratingQueries, servicePrice]
  );

  const toggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      if (selectedIds.length < 3) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const isCompareMode = selectedUrlIds.length >= 2 && selectedUrlIds.length <= 3;

  if (isCompareMode) {
    const comparedProviders = selectedUrlIds
      .map(id => candidates.find(c => c.id === id))
      .filter((p): p is ComparedProvider => p !== undefined);

    if (nearbyQuery.isLoading || addressesQuery.isLoading) {
      return (
        <div className="flex flex-col min-h-screen bg-neutral-50">
          <FlowHeader title="Compare Providers" step={7} totalSteps={7} />
          <div className="p-4 space-y-3" aria-label="Loading providers">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse rounded-xl border border-neutral-200 bg-white p-4">
                <div className="h-4 w-1/3 rounded bg-neutral-200" />
                <div className="mt-2 h-3 w-2/3 rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (comparedProviders.length < 2) {
      return (
        <div className="flex flex-col min-h-screen bg-neutral-50">
          <FlowHeader title="Compare Providers" step={7} totalSteps={7} />
          <div className="p-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-800">
              <p className="font-bold">These providers are no longer available</p>
              <p className="mt-1">The selected providers were not found in the live search. Pick again from the current results.</p>
              <button
                onClick={() => router.push(withFunnelParams("/request/providers/list", funnel))}
                className="mt-4 rounded-xl bg-[#E3C56A] px-5 py-2.5 font-bold text-white"
              >
                Back to results
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Calculate best values for highlighting (real fields only)
    const highestRating = Math.max(...comparedProviders.map(p => p.rating));
    const nearest = Math.min(...comparedProviders.map(p => p.distanceKm));
    const bestMatch = Math.max(...comparedProviders.map(p => p.matchScore));

    const scores = comparedProviders.map(p => {
      const ratingScore = highestRating === 0 ? 0 : p.rating / highestRating;
      const distScore = p.distanceKm <= 0 ? 1 : nearest / p.distanceKm;
      const matchScore = bestMatch === 0 ? 0 : p.matchScore / bestMatch;
      return { id: p.id, score: ratingScore + distScore + matchScore };
    });

    const bestScoreId = scores.reduce((prev, current) => (prev.score > current.score) ? prev : current).id;

    const rows = [
      {
        id: "rating",
        label: "Rating",
        render: (p: ComparedProvider) => (
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-500 fill-amber-500" />
            <span className="font-medium text-neutral-900">{p.reviews > 0 ? p.rating : "New"}</span>
          </div>
        ),
        isBest: (p: ComparedProvider) => p.rating === highestRating && p.reviews > 0
      },
      {
        id: "reviews",
        label: "Reviews",
        render: (p: ComparedProvider) => <span className="text-neutral-600">{p.reviews} reviews</span>,
        isBest: () => false
      },
      {
        id: "price",
        label: "Price (from)",
        render: (p: ComparedProvider) => <span className="font-bold text-neutral-900">₹{p.priceFrom}</span>,
        isBest: () => false
      },
      {
        id: "distance",
        label: "Distance",
        render: (p: ComparedProvider) => (
          <div className="flex items-center gap-1 text-neutral-600">
            <FiMapPin className="shrink-0" />
            <span>{p.distanceKm.toFixed(1)} km</span>
          </div>
        ),
        isBest: (p: ComparedProvider) => p.distanceKm === nearest
      },
      {
        id: "match",
        label: "Match score",
        render: (p: ComparedProvider) => (
          <span className="font-medium text-neutral-900">{Math.round(p.matchScore)}</span>
        ),
        isBest: (p: ComparedProvider) => p.matchScore === bestMatch
      },
      {
        id: "eta",
        label: "ETA",
        render: (p: ComparedProvider) => <span className="text-neutral-600">{p.etaMinutes} min</span>,
        isBest: () => false
      },
      {
        id: "availability",
        label: "Availability",
        render: (p: ComparedProvider) => (
          <span className={`font-medium ${p.available ? "text-green-600" : "text-neutral-500"}`}>
            {p.available ? "Available now" : "Busy"}
          </span>
        ),
        isBest: () => false
      },
      {
        id: "verified",
        label: "Background Verified",
        render: (p: ComparedProvider) => (
          p.verified ? (
            <FiCheckCircle className="text-emerald-500 w-5 h-5 mx-auto" />
          ) : (
            <FiXCircle className="text-rose-500 w-5 h-5 mx-auto" />
          )
        ),
        isBest: () => false
      }
    ];

    return (
      <div className="flex flex-col min-h-screen bg-neutral-50 pb-24">
        <FlowHeader title="Compare Providers" step={7} totalSteps={7} />
        
        <div className="bg-white sticky top-[60px] z-10 border-b border-neutral-200 px-4 py-3 flex justify-between items-center shadow-sm">
          <h2 className="font-semibold text-neutral-900">Comparing {comparedProviders.length} providers</h2>
          <button 
            onClick={() => router.push(`/request/providers/compare?service=${serviceId}`)}
            className="text-[#B8860B] font-medium text-sm px-3 py-1.5 bg-[#FBF3DE] rounded-full"
          >
            Change
          </button>
        </div>

        <div className="overflow-x-auto hide-scrollbar">
          <div className="min-w-max">
            {/* Headers */}
            <div className="flex border-b border-neutral-200 bg-white">
              <div className="w-28 p-4 shrink-0 bg-neutral-50/50 border-r border-neutral-100 flex items-center">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Metrics</span>
              </div>
              
              {comparedProviders.map((p, i) => (
                <motion.div 
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  key={p.id} 
                  className="w-40 p-4 shrink-0 flex flex-col items-center border-r border-neutral-100 relative bg-white"
                >
                  {p.id === bestScoreId && (
                    <div className="absolute -top-3 bg-[#E3C56A] text-[#96730B] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm border border-[#B8860B]/20">
                      <FiAward /> BEST VALUE
                    </div>
                  )}
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center text-white font-bold text-lg mb-2 shadow-sm">
                    {p.initials}
                  </div>
                  <h3 className="font-semibold text-neutral-900 text-center leading-tight mb-1">{p.name}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${p.verified ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500"}`}>
                    {p.badge}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Rows */}
            {rows.map((row, i) => (
              <motion.div 
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                key={row.id} 
                className="flex border-b border-neutral-100 bg-white hover:bg-neutral-50 transition-colors"
              >
                <div className="w-28 p-4 shrink-0 bg-neutral-50/50 border-r border-neutral-100 flex items-center">
                  <span className="text-sm font-medium text-neutral-700">{row.label}</span>
                </div>
                {comparedProviders.map((p) => {
                  const isBestCell = row.isBest(p);
                  return (
                    <div 
                      key={p.id} 
                      className={`w-40 p-4 shrink-0 border-r border-neutral-100 flex items-center justify-center text-center text-sm ${isBestCell ? 'bg-[#FBF3DE]' : ''}`}
                    >
                      {isBestCell ? (
                        <motion.div
                          initial={{ scale: 0.95 }}
                          animate={{ scale: 1 }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          {row.render(p)}
                        </motion.div>
                      ) : (
                        row.render(p)
                      )}
                    </div>
                  )
                })}
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA bottom bar */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-neutral-200 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] z-20 flex gap-3 overflow-x-auto hide-scrollbar">
          {comparedProviders.map((p) => (
            <button
              key={p.id}
              onClick={() => router.push(withFunnelParams("/request/booking/confirm", funnel, { provider: p.id }))}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-medium transition-colors text-sm shadow-sm ${
                p.id === bestScoreId 
                  ? 'bg-[#E3C56A] text-[#96730B] hover:bg-[#d8bb64]' 
                  : 'bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              Book {p.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Picker Mode
  return (
    <div className="flex flex-col min-h-screen bg-neutral-50">
      <FlowHeader title="Compare Providers" step={7} totalSteps={7} />
      
      <div className="p-4 flex-1 pb-24">
        <h1 className="text-xl font-bold text-neutral-900 mb-1">Select providers to compare</h1>
        <p className="text-neutral-500 text-sm mb-6">Choose 2 or 3 providers</p>

        <div className="space-y-3">
          {nearbyQuery.isLoading || addressesQuery.isLoading ? (
            <div className="space-y-3" aria-label="Loading providers">
              {[0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse rounded-xl border border-neutral-200 bg-white p-4">
                  <div className="h-4 w-1/3 rounded bg-neutral-200" />
                </div>
              ))}
            </div>
          ) : candidates.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
              <p className="font-semibold text-neutral-900">No live providers found</p>
              <p className="mt-1 text-sm text-neutral-500">
                Search found no nearby providers for this service and address. Adjust the address
                or try again later.
              </p>
            </div>
          ) : (
          candidates.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            const isDisabled = !isSelected && selectedIds.length >= 3;

            return (
              <div
                key={p.id}
                onClick={() => !isDisabled && toggleSelection(p.id)}
                className={`flex p-3 rounded-xl border bg-white cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#E3C56A] ring-1 ring-[#E3C56A] shadow-sm'
                    : isDisabled
                      ? 'border-neutral-200 opacity-60 grayscale-[0.5]'
                      : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <div className="mr-3 mt-1">
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-[#E3C56A] border-[#E3C56A]' : 'border-neutral-300'
                  }`}>
                    {isSelected && <FiCheckCircle className="text-white w-3 h-3" />}
                  </div>
                </div>

                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center text-white font-bold shrink-0 mr-3">
                  {p.initials}
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-neutral-900">{p.name}</h3>
                    <span className="font-bold text-neutral-900">₹{p.priceFrom}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-neutral-500">
                    <div className="flex items-center gap-1">
                      <FiStar className="text-amber-500 fill-amber-500" />
                      <span className="font-medium text-neutral-700">{p.reviews > 0 ? p.rating : "New"}</span>
                      <span>({p.reviews})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiMapPin />
                      <span>{p.distanceKm.toFixed(1)} km</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
          )}
        </div>
      </div>

      {/* Picker Sticky Button */}
      {selectedIds.length >= 2 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-neutral-200 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] z-20">
          <button
            onClick={() => {
              const newUrl = new URL(window.location.href);
              newUrl.searchParams.set("ids", selectedIds.join(','));
              if (serviceId) newUrl.searchParams.set("service", serviceId);
              router.push(newUrl.pathname + newUrl.search);
            }}
            className="w-full bg-[#E3C56A] text-[#96730B] py-3.5 rounded-xl font-bold hover:bg-[#d8bb64] transition-colors shadow-sm"
          >
            Compare {selectedIds.length} Providers
          </button>
        </div>
      )}
    </div>
  );
}

export function CompareProviders() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E3C56A]"></div></div>}>
      <CompareProvidersContent />
    </Suspense>
  );
}
