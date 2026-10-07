"use client";

import { Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { FiArrowLeft, FiShare2, FiShield, FiStar, FiMessageSquare, FiBriefcase, FiClock, FiCheck, FiTool, FiBarChart2 } from "react-icons/fi";
import { PROVIDERS } from "@/lib/providers-data";
import Link from "next/link";

function ProviderProfileContent() {
  const params = useParams();
  const id = params.id as string;
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") || "ac-repair";
  const router = useRouter();

  const provider = PROVIDERS.find((p) => p.id === id);

  if (!provider) {
    return <div className="p-8 text-center text-neutral-500">Provider not found</div>;
  }

  // animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-neutral-50 pb-32 max-w-3xl mx-auto relative">
      {/* Hero Section */}
      <div className={`w-full h-40 bg-gradient-to-br ${provider.avatarBg} relative`}>
        {/* Buttons */}
        <div className="absolute top-4 left-4">
          <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors">
            <FiArrowLeft size={20} />
          </button>
        </div>
        <div className="absolute top-4 right-4">
          <button className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors">
            <FiShare2 size={20} />
          </button>
        </div>

        {/* Avatar */}
        <div className={`absolute -bottom-12 left-6 h-24 w-24 rounded-full border-4 border-white bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center shadow-lg`}>
          <span className="text-3xl font-bold text-white">{provider.initials}</span>
        </div>
      </div>

      <div className="pt-14 px-6 pb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              {provider.name}
              {provider.verified && <FiShield className="text-blue-500 fill-blue-100" size={20} />}
            </h1>
            <p className="text-neutral-600 mt-1">{provider.specialty}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium border ${provider.badgeColor}`}>
            {provider.badge}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center justify-between mt-6 bg-white rounded-2xl p-4 shadow-sm border border-neutral-100">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 text-neutral-900 font-bold">
              <FiStar className="text-amber-400 fill-amber-400" /> {provider.rating}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Rating</span>
          </div>
          <div className="w-px h-8 bg-neutral-200"></div>
          <div className="flex flex-col items-center">
            <div className="text-neutral-900 font-bold flex items-center gap-1">
              <FiMessageSquare className="text-neutral-400" /> {provider.reviews}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Reviews</span>
          </div>
          <div className="w-px h-8 bg-neutral-200"></div>
          <div className="flex flex-col items-center">
            <div className="text-neutral-900 font-bold flex items-center gap-1">
              <FiBriefcase className="text-neutral-400" /> {provider.jobs}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Jobs</span>
          </div>
          <div className="w-px h-8 bg-neutral-200"></div>
          <div className="flex flex-col items-center">
            <div className="text-neutral-900 font-bold flex items-center gap-1">
              <FiClock className="text-neutral-400" /> {provider.experience}y
            </div>
            <span className="text-xs text-neutral-500 mt-1">Experience</span>
          </div>
        </div>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="px-6 space-y-4"
      >
        {/* About */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-3">About {provider.name.split(' ')[0]}</h2>
          <p className="text-neutral-600 leading-relaxed text-sm">
            Experienced and reliable {provider.specialty} serving the Pune area for over {provider.experience} years. Specializes in providing fast, high-quality service with a focus on customer satisfaction and long-lasting solutions.
          </p>
        </motion.div>

        {/* Skills */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-3">Skills & Expertise</h2>
          <div className="flex flex-wrap gap-2">
            {provider.skills.map((skill, i) => (
              <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700">
                <FiCheck className="text-green-500" />
                {skill}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Services Offered */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-4">Services Offered</h2>
          <div className="space-y-4">
            {[
              { name: "AC Regular Service", price: "₹399 - ₹599" },
              { name: "Deep Cleaning", price: "₹799 - ₹999" },
              { name: "Gas Refill", price: "₹1499 - ₹2499" },
              { name: "Repair & Diagnostic", price: "₹299" },
            ].map((svc, i) => (
              <div key={i} className="flex items-center justify-between pb-4 border-b border-neutral-100 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FBF3DE] text-[#B8860B] flex items-center justify-center">
                    <FiTool />
                  </div>
                  <span className="font-medium text-neutral-900">{svc.name}</span>
                </div>
                <div className="text-sm font-semibold text-neutral-900 bg-neutral-50 px-2 py-1 rounded">
                  {svc.price}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Reviews Preview */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-neutral-900">Reviews ({provider.reviews})</h2>
            <Link href={`/request/providers/${id}/reviews?service=${serviceId}`} className="text-sm text-[#E3B341] font-medium hover:underline">
              See All
            </Link>
          </div>
          
          <div className="space-y-4">
            {[
              { name: "Rahul S.", rating: 5, date: "2 days ago", text: "Excellent service! Arrived on time and fixed my AC issue perfectly." },
              { name: "Neha P.", rating: 5, date: "1 week ago", text: "Very professional and polite. Explained the problem clearly before fixing it." },
              { name: "Vikram M.", rating: 4, date: "2 weeks ago", text: "Good work, AC is cooling well now. Slightly delayed arrival but overall satisfied." },
            ].map((review, i) => (
              <div key={i} className="p-4 rounded-xl border border-neutral-100 bg-neutral-50/50">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-neutral-900">{review.name}</span>
                  <span className="text-xs text-neutral-500">{review.date}</span>
                </div>
                <div className="flex gap-1 mb-2">
                  {[...Array(5)].map((_, j) => (
                    <FiStar key={j} className={`w-3.5 h-3.5 ${j < review.rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'}`} />
                  ))}
                </div>
                <p className="text-sm text-neutral-600 line-clamp-2">{review.text}</p>
              </div>
            ))}
          </div>
          
          <Link href={`/request/providers/${id}/reviews?service=${serviceId}`}>
            <button className="w-full mt-4 py-3 rounded-xl border border-neutral-200 text-neutral-700 font-medium hover:bg-neutral-50 transition-colors">
              See All Reviews
            </button>
          </Link>
        </motion.div>

        {/* Availability */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-4">Availability Today</h2>
          <div className="flex flex-wrap gap-2">
            {["9:00 AM", "11:00 AM", "2:00 PM", "4:00 PM", "Tomorrow 10 AM"].map((time, i) => (
              <div key={i} className="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700">
                {time}
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 pb-8 z-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-3">
            <span className="text-sm text-neutral-500">Starting from </span>
            <span className="font-bold text-lg text-neutral-900">₹{provider.priceFrom}</span>
          </div>
          <div className="flex gap-3">
            <button className="flex-1 py-3.5 px-4 rounded-xl border border-neutral-200 text-neutral-700 font-medium flex items-center justify-center gap-2 hover:bg-neutral-50">
              <FiBarChart2 /> Compare
            </button>
            <button 
              onClick={() => router.push(`/request/booking/confirm?provider=${id}&service=${serviceId}`)}
              className="flex-[2] py-3.5 px-4 rounded-xl bg-[#E3C56A] text-neutral-900 font-bold hover:bg-[#B8860B] transition-colors"
            >
              Book This Provider
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProviderProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <ProviderProfileContent />
    </Suspense>
  );
}
