"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { FiArrowLeft, FiStar, FiImage, FiThumbsUp } from "react-icons/fi";
import { PROVIDERS } from "@/lib/providers-data";

function ProviderReviewsContent() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  
  const provider = PROVIDERS.find((p) => p.id === id);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!provider) {
    return <div className="p-8 text-center text-neutral-500">Provider not found</div>;
  }

  const distribution = [
    { stars: 5, percent: 65, count: Math.round(provider.reviews * 0.65) },
    { stars: 4, percent: 22, count: Math.round(provider.reviews * 0.22) },
    { stars: 3, percent: 8, count: Math.round(provider.reviews * 0.08) },
    { stars: 2, percent: 3, count: Math.round(provider.reviews * 0.03) },
    { stars: 1, percent: 2, count: Math.round(provider.reviews * 0.02) },
  ];

  const mockReviews = [
    { id: 1, name: "Rahul S.", rating: 5, date: "2 days ago", text: "Excellent service! Arrived on time and fixed my AC issue perfectly. Very polite behavior.", hasPhoto: true, helpful: 12, bg: "from-blue-400 to-indigo-500", initials: "RS" },
    { id: 2, name: "Neha P.", rating: 5, date: "1 week ago", text: "Very professional and polite. Explained the problem clearly before fixing it. Would definitely recommend.", hasPhoto: false, helpful: 8, bg: "from-rose-400 to-pink-500", initials: "NP" },
    { id: 3, name: "Vikram M.", rating: 4, date: "2 weeks ago", text: "Good work, AC is cooling well now. Slightly delayed arrival but overall satisfied with the service.", hasPhoto: false, helpful: 3, bg: "from-amber-400 to-orange-500", initials: "VM" },
    { id: 4, name: "Sneha K.", rating: 5, date: "3 weeks ago", text: "Quick and efficient. Identified the gas leak in no time and fixed it. AC feels like new.", hasPhoto: true, helpful: 15, bg: "from-emerald-400 to-teal-500", initials: "SK" },
    { id: 5, name: "Aditya R.", rating: 4, date: "1 month ago", text: "Service was good, but they didn't have the spare part initially. Had to wait an extra day.", hasPhoto: false, helpful: 2, bg: "from-violet-400 to-purple-500", initials: "AR" },
    { id: 6, name: "Pooja D.", rating: 5, date: "1 month ago", text: "Very neat work. Cleaned up everything after the AC servicing was done.", hasPhoto: false, helpful: 5, bg: "from-cyan-400 to-blue-500", initials: "PD" },
    { id: 7, name: "Kunal T.", rating: 3, date: "2 months ago", text: "Average service. The technician seemed in a hurry.", hasPhoto: false, helpful: 0, bg: "from-gray-400 to-gray-500", initials: "KT" },
    { id: 8, name: "Meera W.", rating: 5, date: "2 months ago", text: "Highly experienced professional. Knew exactly what to do. Great value for money.", hasPhoto: false, helpful: 7, bg: "from-fuchsia-400 to-pink-500", initials: "MW" },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 pb-10">
      <div className="max-w-3xl mx-auto bg-white min-h-screen shadow-sm relative pb-10">
        
        {/* Header */}
        <div className="flex items-center px-4 py-4 border-b border-neutral-100 bg-white sticky top-0 z-10">
          <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full hover:bg-neutral-100 text-neutral-700">
            <FiArrowLeft size={24} />
          </button>
          <h1 className="text-lg font-bold text-neutral-900 ml-2">Reviews</h1>
        </div>

        <div className="p-6">
          {/* Hero Rating Section */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 mb-6 flex flex-col items-center">
            <div className="text-[64px] font-bold text-[#E3B341] leading-none mb-2">{provider.rating}</div>
            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} className={`w-6 h-6 ${i < Math.floor(provider.rating) ? 'text-[#E3B341] fill-[#E3B341]' : 'text-neutral-200 fill-neutral-200'}`} />
              ))}
            </div>
            <div className="text-neutral-500 font-medium">({provider.reviews} reviews)</div>

            {/* Rating Distribution */}
            <div className="w-full mt-8 space-y-3">
              {distribution.map((dist, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 text-sm font-medium text-neutral-600 text-right">{dist.stars}★</div>
                  <div className="flex-1 h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                    {mounted && (
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${dist.percent}%` }}
                        transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                        className="h-full bg-[#E3C56A] rounded-full"
                      />
                    )}
                  </div>
                  <div className="w-8 text-sm text-neutral-500">{dist.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            <button className="px-4 py-2 rounded-full bg-neutral-900 text-white text-sm font-medium whitespace-nowrap">All Reviews</button>
            <button className="px-4 py-2 rounded-full bg-white border border-neutral-200 text-neutral-700 text-sm font-medium whitespace-nowrap">5★ Only</button>
            <button className="px-4 py-2 rounded-full bg-white border border-neutral-200 text-neutral-700 text-sm font-medium whitespace-nowrap">4★ Only</button>
            <button className="px-4 py-2 rounded-full bg-white border border-neutral-200 text-neutral-700 text-sm font-medium whitespace-nowrap">3★ Only</button>
          </div>

          {/* Review Cards */}
          <div className="space-y-4">
            {mockReviews.map((review, i) => (
              <motion.div 
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-5"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${review.bg} flex items-center justify-center text-white font-bold text-sm shadow-inner`}>
                      {review.initials}
                    </div>
                    <div>
                      <div className="font-bold text-neutral-900">{review.name}</div>
                      <div className="text-xs text-neutral-500">{review.date}</div>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <FiStar key={j} className={`w-4 h-4 ${j < review.rating ? 'text-[#E3B341] fill-[#E3B341]' : 'text-neutral-200 fill-neutral-200'}`} />
                  ))}
                </div>
                
                <p className="text-neutral-700 text-sm leading-relaxed mb-4">
                  {review.text}
                </p>

                {review.hasPhoto && (
                  <div className="flex gap-2 mb-4">
                    <div className="w-20 h-20 bg-neutral-100 rounded-xl flex flex-col items-center justify-center text-neutral-400 border border-neutral-200">
                      <FiImage size={20} className="mb-1" />
                      <span className="text-[10px] font-medium">Photo</span>
                    </div>
                    <div className="w-20 h-20 bg-neutral-100 rounded-xl flex flex-col items-center justify-center text-neutral-400 border border-neutral-200">
                      <FiImage size={20} className="mb-1" />
                      <span className="text-[10px] font-medium">Photo</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-700 transition-colors">
                    <FiThumbsUp size={14} /> Helpful ({review.helpful})
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

export default function ProviderReviewsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <ProviderReviewsContent />
    </Suspense>
  );
}
