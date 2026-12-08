"use client"
import { useState, useMemo, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'motion/react'
import { useQueries } from '@tanstack/react-query'
import { ProviderFilterSheet, FilterState, DEFAULT_FILTERS } from '@/components/User/request/ProviderFilterSheet'
import { readFunnelParams, withFunnelParams, isUuid } from '@/lib/funnel-params'
import { useMyAddresses } from '@/hooks/AddressHooks'
import { useHasValidAuthSession } from '@/lib/auth-session'
import { useNearbyProviders } from '@/hooks/MatchingHooks'
import { useServices } from '@/hooks/ServiceHook'
import { getProviderProfileById } from '@/service/ProviderService'
import { getProviderRating } from '@/service/ReviewService'
import type { NearbyProviderResponse } from '@/types/matching'
import { 
  FiMap, 
  FiSliders, 
  FiStar, 
  FiMapPin, 
  FiBriefcase, 
  FiClock, 
  FiCheckCircle, 
  FiSearch,
  FiChevronRight
} from 'react-icons/fi'

interface NearbyRow {
  providerId: string;
  name: string;
  verified: boolean;
  available: boolean;
  rating: number;
  reviews: number;
  distanceKm: number;
  matchScore: number;
  rank: number;
  etaMinutes: number;
  priceFrom: number;
  serviceName: string;
}

function ProviderListContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const funnel = useMemo(() => readFunnelParams(searchParams), [searchParams])

  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [compareIds, setCompareIds] = useState<string[]>([])

  // Real discovery chain: saved address -> coordinates -> nearby providers.
  const hasValidSession = useHasValidAuthSession()
  const addressesQuery = useMyAddresses()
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
      ? { latitude: coords.latitude, longitude: coords.longitude, serviceId: funnel.service, radius: filters.maxDistance }
      : null
  );
  const nearby: NearbyProviderResponse[] = useMemo(
    () => nearbyQuery.data?.providers ?? [],
    [nearbyQuery.data]
  );

  const profileQueries = useQueries({
    queries: nearby.map((n) => ({
      queryKey: ['providers', n.providerId],
      queryFn: () => getProviderProfileById(n.providerId),
      enabled: hasValidSession && !!n.providerId,
      staleTime: 60_000,
    })),
  });
  const ratingQueries = useQueries({
    queries: nearby.map((n) => ({
      queryKey: ['reviews', 'provider', n.providerId, 'rating'],
      queryFn: () => getProviderRating(n.providerId),
      enabled: !!n.providerId,
      staleTime: 60_000,
    })),
  });

  const servicesQuery = useServices();
  const servicePrice = useMemo(() => {
    const list = Array.isArray(servicesQuery.data) ? servicesQuery.data : [];
    const svc = list.find((s) => String(s.id) === funnel.service);
    return {
      name: svc?.name ?? 'Service',
      priceFrom: Number(svc?.basePrice ?? 0),
    };
  }, [servicesQuery.data, funnel.service]);

  const rows: NearbyRow[] = useMemo(() => {
    return nearby.map((n, i) => {
      const profile = profileQueries[i]?.data;
      const rating = ratingQueries[i]?.data;
      const name = profile
        ? `${profile.firstName} ${profile.lastName}`.trim() || `Provider ${n.providerId.slice(0, 8)}`
        : `Provider ${n.providerId.slice(0, 8)}`;
      return {
        providerId: n.providerId,
        name,
        verified: profile?.verificationStatus === 'VERIFIED',
        available: !!profile?.availability,
        rating: rating ? Number(rating.averageRating.toFixed(1)) : 0,
        reviews: rating ? Number(rating.totalReviews) : 0,
        distanceKm: n.distanceKm,
        matchScore: n.matchScore,
        rank: n.rank,
        etaMinutes: n.estimatedArrivalMinutes,
        priceFrom: servicePrice.priceFrom,
        serviceName: servicePrice.name,
      };
    });
  }, [nearby, profileQueries, ratingQueries, servicePrice]);

  const filteredAndSortedProviders = useMemo(() => {
    const result = rows.filter((provider) => {
      if (provider.distanceKm > filters.maxDistance) return false;
      if (provider.rating < filters.minRating) return false;
      if (provider.priceFrom > filters.maxPrice) return false;
      // Only "Available now" maps to real data; other slots are ignored.
      if (filters.availability.includes('Available now') && !provider.available) return false;
      return true;
    });

    result.sort((a, b) => {
      switch (filters.sort) {
        case 'nearest':
          return a.distanceKm - b.distanceKm;
        case 'top_rated':
          return b.rating - a.rating;
        case 'price_asc':
        case 'price_desc':
        case 'recommended':
        default:
          return a.rank - b.rank;
      }
    });

    return result;
  }, [rows, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.maxDistance < 20) count++;
    if (filters.minRating > 0) count++;
    if (filters.maxPrice < 2000) count++;
    if (filters.availability.length > 0) count++;
    return count;
  }, [filters]);

  const handleCompareChange = (providerId: string, checked: boolean) => {
    let newCompareIds = [...compareIds];
    if (checked) {
      newCompareIds.push(providerId);
    } else {
      newCompareIds = newCompareIds.filter(id => id !== providerId);
    }
    setCompareIds(newCompareIds);
    
    if (newCompareIds.length >= 2) {
      router.push(withFunnelParams('/request/providers/compare', funnel, { ids: newCompareIds.join(',') }));
    }
  };

  const handleProviderSelect = (providerId: string) => {
    router.push(withFunnelParams(`/request/providers/${providerId}`, funnel));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24 lg:flex-row lg:pb-0">
      {/* Mobile Header / Desktop Topbar */}
      <div className="sticky top-0 z-30 bg-white shadow-sm lg:hidden">
        <div className="px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">
            {filteredAndSortedProviders.length} providers found
          </h1>
          <button 
            onClick={() => router.push(withFunnelParams('/request/providers/map', funnel))}
            className="flex items-center gap-1.5 text-sm font-medium text-[#B8860B] bg-[#FBF3DE] px-3 py-1.5 rounded-full"
          >
            <FiMap className="w-4 h-4" />
            Map View
          </button>
        </div>
        {/* Quick filters row */}
        <div className="px-4 py-2 flex items-center gap-3 overflow-x-auto border-t border-gray-100 no-scrollbar">
          <button 
            onClick={() => setIsSheetOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white text-sm font-medium text-gray-700 whitespace-nowrap shadow-sm hover:border-[#E3C56A] transition-colors"
          >
            <FiSliders className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#E3C56A] text-white text-xs">
                {activeFilterCount}
              </span>
            )}
          </button>
          
          <div className="h-4 w-px bg-gray-300 flex-shrink-0" />
          
          {['nearest', 'top_rated'].map((sortType) => (
            <button
              key={sortType}
              onClick={() => setFilters({ ...filters, sort: sortType })}
              className={`px-3 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-colors ${
                filters.sort === sortType 
                  ? 'border-[#E3C56A] bg-[#FBF3DE] text-[#96730B]' 
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {sortType === 'nearest' ? 'Nearest' : 'Top Rated'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-3xl mx-auto lg:p-6 lg:max-w-5xl">
        {/* Desktop Header */}
        <div className="hidden lg:flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Select a Professional</h1>
            <p className="text-gray-500 mt-1">{filteredAndSortedProviders.length} providers found for your request</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push(withFunnelParams('/request/providers/map', funnel))}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white font-medium text-gray-700 hover:bg-gray-50"
            >
              <FiMap className="w-5 h-5 text-[#B8860B]" />
              Map View
            </button>
            <button 
              onClick={() => setIsSheetOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E3C56A] text-white font-medium shadow-sm hover:bg-[#B8860B] transition-colors"
            >
              <FiSliders className="w-5 h-5" />
              Filter & Sort
              {activeFilterCount > 0 && (
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-white text-xs ml-1">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="p-4 lg:p-0 space-y-4">
          {(!isUuid(funnel.service) || (!coords && !addressesQuery.isLoading)) && (
            <div className="bg-white rounded-2xl p-8 text-center border border-amber-200">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Cannot search yet</h3>
              <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                {!isUuid(funnel.service)
                  ? "This request does not carry a real service ID. Start from service selection to search live providers."
                  : "Your selected address has no coordinates. Edit the address and use current location so nearby providers can be found."}
              </p>
              <button
                onClick={() => router.push(withFunnelParams('/request/select-address', funnel))}
                className="px-6 py-2.5 bg-[#E3C56A] text-white rounded-xl font-semibold hover:bg-[#B8860B] transition-colors"
              >
                Choose Address
              </button>
            </div>
          )}
          {(addressesQuery.isLoading || nearbyQuery.isLoading || servicesQuery.isLoading) && (
            <div className="space-y-4" aria-label="Searching providers">
              {[0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse bg-white rounded-2xl p-4 border border-gray-100">
                  <div className="h-5 w-1/3 rounded bg-gray-200" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          )}
          {(nearbyQuery.isError || addressesQuery.isError) && (
            <div className="bg-white rounded-2xl p-8 text-center border border-rose-200">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Search unavailable</h3>
              <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                Provider search is unreachable. Check that the backend is running.
              </p>
              <button
                onClick={() => { nearbyQuery.refetch(); addressesQuery.refetch(); }}
                className="px-6 py-2.5 bg-[#E3C56A] text-white rounded-xl font-semibold hover:bg-[#B8860B] transition-colors"
              >
                Try again
              </button>
            </div>
          )}
          <AnimatePresence mode="popLayout">
            {filteredAndSortedProviders.length > 0 ? (
              filteredAndSortedProviders.map((provider, index) => (
                <motion.div
                  key={provider.providerId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow relative"
                >
                  {/* Compare Checkbox */}
                  <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm border border-gray-100">
                    <input
                      type="checkbox"
                      id={`compare-${provider.providerId}`}
                      checked={compareIds.includes(provider.providerId)}
                      onChange={(e) => handleCompareChange(provider.providerId, e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-[#E3C56A] focus:ring-[#E3C56A]"
                    />
                    <label htmlFor={`compare-${provider.providerId}`} className="text-xs font-medium text-gray-600 cursor-pointer">
                      Compare
                    </label>
                  </div>

                  {/* Gradient Stripe */}
                  <div className="h-16 w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] opacity-20" />

                  <div className="p-4 -mt-10 relative">
                    {/* Header: Avatar + Info */}
                    <div className="flex gap-4 items-start cursor-pointer" onClick={() => handleProviderSelect(provider.providerId)}>
                      <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold bg-gradient-to-br from-[#E3C56A] to-[#B8860B] border-4 border-white shadow-sm relative shrink-0">
                        {provider.name.charAt(0).toUpperCase()}
                        {provider.verified && (
                          <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-0.5 border-2 border-white">
                            <FiCheckCircle className="w-3 h-3" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 pt-10">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                              {provider.name}
                            </h3>
                            <p className="text-sm text-gray-500 font-medium">{provider.serviceName} • Rank #{provider.rank}</p>
                          </div>

                          <div className="text-right hidden sm:block">
                            <div className="text-lg font-bold text-gray-900">₹{provider.priceFrom} <span className="text-sm font-normal text-gray-500">from</span></div>
                          </div>
                        </div>

                        {/* Rating Row */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex text-[#E3C56A]">
                            {[...Array(5)].map((_, i) => (
                              <FiStar key={i} className={`w-4 h-4 ${i < Math.floor(provider.rating) ? 'fill-current' : 'text-gray-300'}`} />
                            ))}
                          </div>
                          <span className="font-semibold text-sm text-gray-900">{provider.reviews > 0 ? provider.rating : 'New'}</span>
                          <span className="text-xs text-gray-500">({provider.reviews} reviews)</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid (all values from the matching backend) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 p-4 bg-gray-50 rounded-xl cursor-pointer" onClick={() => handleProviderSelect(provider.providerId)}>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiMapPin className="w-3.5 h-3.5" /> Distance
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{provider.distanceKm.toFixed(1)} km</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiBriefcase className="w-3.5 h-3.5" /> Match score
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{Math.round(provider.matchScore)}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiCheckCircle className="w-3.5 h-3.5" /> ETA
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{provider.etaMinutes} min</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiClock className="w-3.5 h-3.5" /> Avail
                        </div>
                        <span className={`text-sm font-semibold ${provider.available ? 'text-green-600' : 'text-gray-900'}`}>
                          {provider.available ? 'Available now' : 'Busy'}
                        </span>
                      </div>
                    </div>

                    {/* Skills & Action */}
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-2 flex-1">
                        {provider.verified && (
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium">
                            Verified provider
                          </span>
                        )}
                        <span className="px-2.5 py-1 bg-[#FBF3DE] text-[#96730B] rounded-lg text-xs font-medium">
                          {provider.serviceName}
                        </span>
                        <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
                          Match #{provider.rank}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100">
                        <div className="sm:hidden">
                          <div className="text-lg font-bold text-gray-900">₹{provider.priceFrom} <span className="text-xs font-normal text-gray-500">from</span></div>
                        </div>
                        <button
                          onClick={() => handleProviderSelect(provider.providerId)}
                          className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors"
                        >
                          Select
                          <FiChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl p-8 text-center border border-gray-100"
              >
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiSearch className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No providers found</h3>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                  We couldn't find any professionals matching your exact criteria. Try adjusting your filters.
                </p>
                <button 
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="px-6 py-2.5 bg-[#E3C56A] text-white rounded-xl font-semibold hover:bg-[#B8860B] transition-colors"
                >
                  Reset Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
          {filteredAndSortedProviders.length > 0 && (
            <div className="text-center pb-8 pt-4">
              <p className="text-sm font-medium text-gray-500 flex items-center justify-center gap-2">
                <FiCheckCircle className="text-green-500" /> Distances and rankings from live matching
              </p>
            </div>
          )}
        </div>
      </div>

      <ProviderFilterSheet 
        open={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onApply={(newFilters) => setFilters(newFilters)}
        initialFilters={filters}
      />
    </div>
  )
}

export default function ProvidersListPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 p-8 flex justify-center"><div className="w-8 h-8 border-4 border-[#E3C56A] border-t-transparent rounded-full animate-spin"></div></div>}>
      <ProviderListContent />
    </Suspense>
  )
}
