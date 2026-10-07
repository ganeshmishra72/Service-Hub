"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { FiStar, FiMapPin, FiBriefcase, FiCheckCircle, FiXCircle, FiAward } from "react-icons/fi";
import { PROVIDERS, Provider } from "@/lib/providers-data";
import { FlowHeader } from "./FlowHeader";

function CompareProvidersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "ac-service";
  const urlIds = searchParams.get("ids");
  
  // URL selected ids
  const selectedUrlIds = urlIds ? urlIds.split(",").filter(Boolean) : [];
  
  // State for picker (local state before applying)
  const [selectedIds, setSelectedIds] = useState<string[]>(selectedUrlIds);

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
      .map(id => PROVIDERS.find(p => p.id === id))
      .filter((p): p is Provider => p !== undefined);

    // Calculate best values for highlighting
    const lowestPrice = Math.min(...comparedProviders.map(p => p.priceFrom));
    const highestRating = Math.max(...comparedProviders.map(p => p.rating));
    const nearest = Math.min(...comparedProviders.map(p => p.distanceKm));

    // Calculate overall best
    // Normalize logic:
    // Price: (max - price) / (max - min)
    // Rating: (rating - min) / (max - min)
    // Distance: (max - distance) / (max - min)
    const maxPrice = Math.max(...comparedProviders.map(p => p.priceFrom));
    const minRating = Math.min(...comparedProviders.map(p => p.rating));
    const maxDistance = Math.max(...comparedProviders.map(p => p.distanceKm));

    const scores = comparedProviders.map(p => {
      const priceScore = maxPrice === lowestPrice ? 1 : (maxPrice - p.priceFrom) / (maxPrice - lowestPrice || 1);
      const ratingScore = highestRating === minRating ? 1 : (p.rating - minRating) / (highestRating - minRating || 1);
      const distScore = maxDistance === nearest ? 1 : (maxDistance - p.distanceKm) / (maxDistance - nearest || 1);
      return { id: p.id, score: priceScore + ratingScore + distScore };
    });

    const bestScoreId = scores.reduce((prev, current) => (prev.score > current.score) ? prev : current).id;

    const rows = [
      {
        id: "rating",
        label: "Rating",
        render: (p: Provider) => (
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-500 fill-amber-500" />
            <span className="font-medium text-neutral-900">{p.rating}</span>
          </div>
        ),
        isBest: (p: Provider) => p.rating === highestRating
      },
      {
        id: "reviews",
        label: "Reviews",
        render: (p: Provider) => <span className="text-neutral-600">{p.reviews} reviews</span>,
        isBest: () => false
      },
      {
        id: "price",
        label: "Price (from)",
        render: (p: Provider) => <span className="font-bold text-neutral-900">₹{p.priceFrom}</span>,
        isBest: (p: Provider) => p.priceFrom === lowestPrice
      },
      {
        id: "distance",
        label: "Distance",
        render: (p: Provider) => (
          <div className="flex items-center gap-1 text-neutral-600">
            <FiMapPin className="shrink-0" />
            <span>{p.distance}</span>
          </div>
        ),
        isBest: (p: Provider) => p.distanceKm === nearest
      },
      {
        id: "experience",
        label: "Experience",
        render: (p: Provider) => (
          <div className="flex items-center gap-1 text-neutral-600">
            <FiBriefcase className="shrink-0" />
            <span>{p.experience} years</span>
          </div>
        ),
        isBest: () => false
      },
      {
        id: "jobs",
        label: "Jobs Completed",
        render: (p: Provider) => <span className="text-neutral-600">{p.jobs}</span>,
        isBest: () => false
      },
      {
        id: "availability",
        label: "Availability",
        render: (p: Provider) => <span className={`font-medium ${p.availableColor}`}>{p.available}</span>,
        isBest: () => false
      },
      {
        id: "skills",
        label: "Top Skills",
        render: (p: Provider) => (
          <div className="flex flex-wrap justify-center gap-1">
            {p.skills.slice(0, 2).map(skill => (
              <span key={skill} className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-md whitespace-nowrap">
                {skill}
              </span>
            ))}
          </div>
        ),
        isBest: () => false
      },
      {
        id: "verified",
        label: "Background Verified",
        render: (p: Provider) => (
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
                  <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${p.avatarBg} flex items-center justify-center text-white font-bold text-lg mb-2 shadow-sm`}>
                    {p.initials}
                  </div>
                  <h3 className="font-semibold text-neutral-900 text-center leading-tight mb-1">{p.name}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${p.badgeColor}`}>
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
              onClick={() => router.push(`/request/booking/confirm?provider=${p.id}&service=${serviceId}`)}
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
          {PROVIDERS.map((p) => {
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

                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${p.avatarBg} flex items-center justify-center text-white font-bold shrink-0 mr-3`}>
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
                      <span className="font-medium text-neutral-700">{p.rating}</span>
                      <span>({p.reviews})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiMapPin />
                      <span>{p.distance}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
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
