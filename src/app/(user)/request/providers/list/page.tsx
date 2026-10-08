"use client"
import { useState, useMemo, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'motion/react'
import { ProviderFilterSheet, FilterState, DEFAULT_FILTERS } from '@/components/User/request/ProviderFilterSheet'
import { PROVIDERS, Provider } from '@/lib/providers-data'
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

function ProviderListContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const serviceId = searchParams.get('service') || 'default'

  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [compareIds, setCompareIds] = useState<string[]>([])

  const filteredAndSortedProviders = useMemo(() => {
    let result = PROVIDERS.filter((provider) => {
      // Distance
      if (provider.distance > filters.maxDistance) return false;
      // Rating
      if (provider.rating < filters.minRating) return false;
      // Price
      if (provider.priceFrom > filters.maxPrice) return false;
      // Experience
      if (provider.experience < filters.minExperience) return false;
      // Availability
      if (filters.availability.length > 0 && !filters.availability.includes(provider.availability)) return false;
      // Skills
      if (filters.skills.length > 0) {
        const hasSkill = provider.skills.some(skill => filters.skills.includes(skill));
        if (!hasSkill) return false;
      }
      return true;
    });

    // Sort
    result.sort((a, b) => {
      switch (filters.sort) {
        case 'nearest':
          return a.distance - b.distance;
        case 'top_rated':
          return b.rating - a.rating;
        case 'price_asc':
          return a.priceFrom - b.priceFrom;
        case 'price_desc':
          return b.experience - a.experience; // Reusing price_desc id for Most Experienced as per spec
        case 'recommended':
        default:
          // Simple recommendation metric: high rating, low distance
          return (b.rating * 10 - b.distance) - (a.rating * 10 - a.distance);
      }
    });

    return result;
  }, [filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.maxDistance < 20) count++;
    if (filters.minRating > 0) count++;
    if (filters.maxPrice < 2000) count++;
    if (filters.minExperience > 0) count++;
    count += filters.availability.length;
    count += filters.skills.length;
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
      router.push(`/request/providers/compare?ids=${newCompareIds.join(',')}&service=${serviceId}`);
    }
  };

  const handleProviderSelect = (providerId: string) => {
    router.push(`/request/providers/${providerId}?service=${serviceId}`);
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
            onClick={() => router.push(`/request/providers/map?service=${serviceId}`)}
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
              onClick={() => router.push(`/request/providers/map?service=${serviceId}`)}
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
          <AnimatePresence mode="popLayout">
            {filteredAndSortedProviders.length > 0 ? (
              filteredAndSortedProviders.map((provider, index) => (
                <motion.div
                  key={provider.id}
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
                      id={`compare-${provider.id}`}
                      checked={compareIds.includes(provider.id)}
                      onChange={(e) => handleCompareChange(provider.id, e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-[#E3C56A] focus:ring-[#E3C56A]"
                    />
                    <label htmlFor={`compare-${provider.id}`} className="text-xs font-medium text-gray-600 cursor-pointer">
                      Compare
                    </label>
                  </div>

                  {/* Gradient Stripe */}
                  <div className={`h-16 w-full bg-gradient-to-r ${provider.avatarBg} opacity-20`} />
                  
                  <div className="p-4 -mt-10 relative">
                    {/* Header: Avatar + Info */}
                    <div className="flex gap-4 items-start cursor-pointer" onClick={() => handleProviderSelect(provider.id)}>
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold bg-gradient-to-br ${provider.avatarBg} border-4 border-white shadow-sm relative shrink-0`}>
                        {provider.name.charAt(0)}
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
                            <p className="text-sm text-gray-500 font-medium">{provider.specialty}</p>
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
                          <span className="font-semibold text-sm text-gray-900">{provider.rating}</span>
                          <span className="text-xs text-gray-500">({provider.reviews} reviews)</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 p-4 bg-gray-50 rounded-xl cursor-pointer" onClick={() => handleProviderSelect(provider.id)}>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiMapPin className="w-3.5 h-3.5" /> Distance
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{provider.distance} km</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiBriefcase className="w-3.5 h-3.5" /> Experience
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{provider.experience} years</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiCheckCircle className="w-3.5 h-3.5" /> Jobs
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{provider.jobsDone}+</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                          <FiClock className="w-3.5 h-3.5" /> Avail
                        </div>
                        <span className={`text-sm font-semibold ${provider.availability === 'Available now' ? 'text-green-600' : 'text-gray-900'}`}>
                          {provider.availability}
                        </span>
                      </div>
                    </div>

                    {/* Skills & Action */}
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-2 flex-1">
                        {provider.skills.slice(0, 3).map(skill => (
                          <span key={skill} className="px-2.5 py-1 bg-[#FBF3DE] text-[#96730B] rounded-lg text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                        {provider.skills.length > 3 && (
                          <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
                            +{provider.skills.length - 3}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100">
                        <div className="sm:hidden">
                          <div className="text-lg font-bold text-gray-900">₹{provider.priceFrom} <span className="text-xs font-normal text-gray-500">from</span></div>
                        </div>
                        <button 
                          onClick={() => handleProviderSelect(provider.id)}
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
                <FiCheckCircle className="text-green-500" /> All providers are background-verified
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
