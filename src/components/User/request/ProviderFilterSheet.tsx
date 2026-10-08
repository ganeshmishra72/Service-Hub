"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FiX, 
  FiStar, 
  FiCheck,
  FiMapPin,
  FiDollarSign,
  FiAward,
  FiClock,
  FiThumbsUp
} from 'react-icons/fi';

export interface FilterState {
  maxDistance: number;       // km, 1-20, default 10
  minRating: number;         // 0-5, default 0
  maxPrice: number;          // ₹, 100-2000, default 2000
  minExperience: number;     // years, 0-15, default 0
  availability: string[];    // multi-select
  skills: string[];          // multi-select
  sort: string;              // 'recommended'|'nearest'|'top_rated'|'price_asc'|'price_desc'
}

export const DEFAULT_FILTERS: FilterState = {
  maxDistance: 10,
  minRating: 0,
  maxPrice: 2000,
  minExperience: 0,
  availability: [],
  skills: [],
  sort: 'recommended'
};

interface ProviderFilterSheetProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  initialFilters?: FilterState;
}

const SORT_OPTIONS = [
  { id: 'recommended', label: 'Recommended', description: 'Best match for your needs', icon: FiThumbsUp },
  { id: 'nearest', label: 'Nearest First', description: 'Closest providers to you', icon: FiMapPin },
  { id: 'top_rated', label: 'Highest Rated', description: 'Providers with the best reviews', icon: FiStar },
  { id: 'price_asc', label: 'Lowest Price', description: 'Most affordable options', icon: FiDollarSign },
  { id: 'price_desc', label: 'Most Experienced', description: 'Veterans in the field', icon: FiAward },
];

const EXPERIENCE_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '2+y', value: 2 },
  { label: '5+y', value: 5 },
  { label: '8+y', value: 8 },
  { label: '10+y', value: 10 },
];

const AVAILABILITY_OPTIONS = ['Available now', 'In 30 min', 'In 1 hr', 'Tomorrow'];
const SKILLS_OPTIONS = ['AC Repair', 'Electrical', 'Plumbing', 'HVAC', 'Cleaning', 'Carpentry', 'Painting', 'Fan Repair'];

export function ProviderFilterSheet({ open, onClose, onApply, initialFilters }: ProviderFilterSheetProps) {
  const [activeTab, setActiveTab] = useState<'filters' | 'sort'>('filters');
  const [filters, setFilters] = useState<FilterState>(initialFilters || DEFAULT_FILTERS);

  useEffect(() => {
    if (open && initialFilters) {
      setFilters(initialFilters);
    }
  }, [open, initialFilters]);

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
  };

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

  const toggleArrayItem = (array: string[], item: string) => {
    if (array.includes(item)) {
      return array.filter((i) => i !== item);
    }
    return [...array, item];
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-xl flex flex-col max-h-[85vh] lg:relative lg:rounded-none lg:h-full lg:max-h-full lg:shadow-none lg:w-80 lg:border-l lg:border-gray-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Filter & Sort</h2>
              <button onClick={onClose} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full lg:hidden">
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 px-4 pt-2">
              <button
                className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${activeTab === 'filters' ? 'text-gray-900' : 'text-gray-500'}`}
                onClick={() => setActiveTab('filters')}
              >
                Filters
                {activeTab === 'filters' && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E3C56A]" />
                )}
              </button>
              <button
                className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${activeTab === 'sort' ? 'text-gray-900' : 'text-gray-500'}`}
                onClick={() => setActiveTab('sort')}
              >
                Sort
                {activeTab === 'sort' && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E3C56A]" />
                )}
              </button>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {activeTab === 'filters' ? (
                <>
                  {/* Distance */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-semibold text-gray-900">Maximum Distance</label>
                      <span className="text-sm text-gray-500">{filters.maxDistance} km</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={filters.maxDistance}
                      onChange={(e) => setFilters({ ...filters, maxDistance: Number(e.target.value) })}
                      className="w-full accent-[#E3C56A]"
                    />
                  </div>

                  {/* Rating */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-900">Minimum Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setFilters({ ...filters, minRating: star === filters.minRating ? 0 : star })}
                          className={`p-2 rounded-lg flex items-center justify-center transition-colors ${
                            star <= filters.minRating ? 'bg-[#FBF3DE] text-[#B8860B]' : 'bg-gray-50 text-gray-400'
                          }`}
                        >
                          <FiStar className={`w-6 h-6 ${star <= filters.minRating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-semibold text-gray-900">Maximum Price</label>
                      <span className="text-sm text-gray-500">₹{filters.maxPrice}</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="2000"
                      step="100"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                      className="w-full accent-[#E3C56A]"
                    />
                  </div>

                  {/* Experience */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-900">Minimum Experience</label>
                    <div className="flex flex-wrap gap-2">
                      {EXPERIENCE_OPTIONS.map((opt) => (
                        <button
                          key={opt.label}
                          onClick={() => setFilters({ ...filters, minExperience: opt.value })}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                            filters.minExperience === opt.value
                              ? 'bg-[#E3C56A] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-900">Availability</label>
                    <div className="flex flex-wrap gap-2">
                      {AVAILABILITY_OPTIONS.map((opt) => {
                        const isSelected = filters.availability.includes(opt);
                        const isNow = opt === 'Available now';
                        const isSoon = opt === 'In 30 min';
                        
                        let baseColor = 'bg-gray-100 text-gray-600 hover:bg-gray-200';
                        if (isSelected) {
                          if (isNow) baseColor = 'bg-green-100 text-green-700 border border-green-200';
                          else if (isSoon) baseColor = 'bg-amber-100 text-amber-700 border border-amber-200';
                          else baseColor = 'bg-[#FBF3DE] text-[#96730B] border border-[#E3C56A]';
                        }

                        return (
                          <button
                            key={opt}
                            onClick={() => setFilters({ ...filters, availability: toggleArrayItem(filters.availability, opt) })}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${baseColor}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-900">Skills & Expertise</label>
                    <div className="flex flex-wrap gap-2">
                      {SKILLS_OPTIONS.map((skill) => (
                        <button
                          key={skill}
                          onClick={() => setFilters({ ...filters, skills: toggleArrayItem(filters.skills, skill) })}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                            filters.skills.includes(skill)
                              ? 'bg-[#FBF3DE] border-[#E3C56A] text-[#96730B]'
                              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  {SORT_OPTIONS.map((option) => {
                    const isSelected = filters.sort === option.id;
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        onClick={() => setFilters({ ...filters, sort: option.id })}
                        className={`w-full flex items-center p-4 rounded-xl border-2 transition-all text-left ${
                          isSelected ? 'border-[#E3C56A] bg-[#FBF3DE]/30' : 'border-transparent bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className={`p-2 rounded-full mr-4 ${isSelected ? 'bg-[#E3C56A] text-white' : 'bg-white text-gray-400 shadow-sm'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h4 className={`font-semibold ${isSelected ? 'text-gray-900' : 'text-gray-700'}`}>{option.label}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">{option.description}</p>
                        </div>
                        {isSelected && (
                          <div className="text-[#E3C56A]">
                            <FiCheck className="w-6 h-6" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sticky Bottom Actions */}
            <div className="p-4 border-t border-gray-100 bg-white flex items-center gap-4">
              <button
                onClick={handleReset}
                className="px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-xl"
              >
                Reset All
              </button>
              <button
                onClick={handleApply}
                className="flex-1 bg-[#E3C56A] hover:bg-[#B8860B] text-white py-3 rounded-xl font-semibold shadow-md shadow-[#E3C56A]/20 transition-all flex items-center justify-center gap-2"
              >
                Apply Filters
                {activeFilterCount > 0 && (
                  <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Add useMemo import required above
import { useMemo } from 'react';
