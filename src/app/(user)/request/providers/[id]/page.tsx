"use client";

import { Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { FiArrowLeft, FiShare2, FiShield, FiStar, FiMessageSquare, FiBriefcase, FiClock, FiCheck, FiTool, FiBarChart2 } from "react-icons/fi";
import { readFunnelParams, withFunnelParams, isUuid } from "@/lib/funnel-params";
import { useProviderById } from "@/hooks/ProviderHooks";
import { useProviderRating, useProviderReviews } from "@/hooks/ReviewHooks";
import { useServices } from "@/hooks/ServiceHook";
import { useMyAddresses } from "@/hooks/AddressHooks";
import { useNearbyProviders } from "@/hooks/MatchingHooks";
import Link from "next/link";

function ProviderProfileContent() {
  const params = useParams();
  const id = params.id as string;
  const searchParams = useSearchParams();
  const funnel = readFunnelParams(searchParams);
  const serviceId = funnel.service || "ac-repair";
  const router = useRouter();

  const profileQuery = useProviderById(isUuid(id) ? id : null);
  const ratingQuery = useProviderRating(isUuid(id) ? id : null);
  const reviewsQuery = useProviderReviews(isUuid(id) ? id : null);
  const servicesQuery = useServices();
  const addressesQuery = useMyAddresses();

  const profile = profileQuery.data ?? null;
  const rating = ratingQuery.data ?? null;
  const reviews = reviewsQuery.data?.content ?? [];

  const service = (Array.isArray(servicesQuery.data) ? servicesQuery.data : [])
    .find((s) => String(s.id) === funnel.service);

  const address = (addressesQuery.data ?? []).find((a) => a.id === funnel.address) ?? null;
  const nearbyQuery = useNearbyProviders(
    isUuid(funnel.service) && address?.latitude != null && address?.longitude != null
      ? { latitude: address.latitude, longitude: address.longitude, serviceId: funnel.service }
      : null
  );
  const match = (nearbyQuery.data?.providers ?? []).find((n) => n.providerId === id) ?? null;

  const name = profile
    ? `${profile.firstName} ${profile.lastName}`.trim() || "Provider"
    : "Provider";
  const verified = profile?.verificationStatus === "VERIFIED";
  const available = !!profile?.availability;

  if (!isUuid(id)) {
    return <div className="p-8 text-center text-neutral-500">Invalid provider reference. Open a provider from the live search results.</div>;
  }

  if (profileQuery.isLoading) {
    return <div className="p-8 text-center text-neutral-500">Loading provider...</div>;
  }

  if (profileQuery.isError || !profile) {
    return (
      <div className="p-8 text-center">
        <p className="font-bold text-neutral-900">Could not load provider</p>
        <p className="mt-1 text-sm text-neutral-500">Check that the backend is running.</p>
        <button onClick={() => profileQuery.refetch()} className="mt-4 rounded-xl bg-[#E3C56A] px-5 py-2.5 text-sm font-bold text-white">
          Try again
        </button>
      </div>
    );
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
      <div className="w-full h-40 bg-gradient-to-br from-[#E3C56A] to-[#B8860B] relative">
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
        <div className="absolute -bottom-12 left-6 h-24 w-24 rounded-full border-4 border-white bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center shadow-lg">
          <span className="text-3xl font-bold text-white">{name.charAt(0).toUpperCase()}</span>
        </div>
      </div>

      <div className="pt-14 px-6 pb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              {name}
              {verified && <FiShield className="text-blue-500 fill-blue-100" size={20} />}
            </h1>
            <p className="text-neutral-600 mt-1">{service?.name ?? "Home service professional"}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium border ${verified ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-neutral-100 text-neutral-500 border-neutral-200"}`}>
            {profile.verificationStatus}
          </div>
        </div>

        {/* Quick Stats (live data only) */}
        <div className="flex items-center justify-between mt-6 bg-white rounded-2xl p-4 shadow-sm border border-neutral-100">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 text-neutral-900 font-bold">
              <FiStar className="text-amber-400 fill-amber-400" /> {rating && rating.totalReviews > 0 ? rating.averageRating.toFixed(1) : "New"}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Rating</span>
          </div>
          <div className="w-px h-8 bg-neutral-200"></div>
          <div className="flex flex-col items-center">
            <div className="text-neutral-900 font-bold flex items-center gap-1">
              <FiMessageSquare className="text-neutral-400" /> {rating?.totalReviews ?? 0}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Reviews</span>
          </div>
          <div className="w-px h-8 bg-neutral-200"></div>
          <div className="flex flex-col items-center">
            <div className="text-neutral-900 font-bold flex items-center gap-1">
              <FiBriefcase className="text-neutral-400" /> {match ? `${match.distanceKm.toFixed(1)} km` : "—"}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Distance</span>
          </div>
          <div className="w-px h-8 bg-neutral-200"></div>
          <div className="flex flex-col items-center">
            <div className={`font-bold flex items-center gap-1 ${available ? "text-green-600" : "text-neutral-900"}`}>
              <FiClock className="text-neutral-400" /> {available ? "Online" : "Busy"}
            </div>
            <span className="text-xs text-neutral-500 mt-1">Availability</span>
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
          <h2 className="text-lg font-bold text-neutral-900 mb-3">About {name.split(' ')[0]}</h2>
          <p className="text-neutral-600 leading-relaxed text-sm">
            {profile.bio || "This provider has not added a bio yet."}
          </p>
        </motion.div>

        {/* Verification & availability (live facts only) */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-3">Verification & Availability</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-neutral-700">
              <FiCheck className="text-green-500" />
              Verification status: <strong>{profile.verificationStatus}</strong>
            </div>
            <div className="flex items-center gap-2 text-neutral-700">
              <FiCheck className="text-green-500" />
              Currently: <strong>{available ? "Available for new requests" : "Not available right now"}</strong>
            </div>
            {match && (
              <div className="flex items-center gap-2 text-neutral-700">
                <FiCheck className="text-green-500" />
                {match.distanceKm.toFixed(1)} km away • ETA ~{match.estimatedArrivalMinutes} min • match score {Math.round(match.matchScore)}
              </div>
            )}
          </div>
        </motion.div>

        {/* Requested service */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-4">Requested Service</h2>
          <div className="flex items-center justify-between pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FBF3DE] text-[#B8860B] flex items-center justify-center">
                <FiTool />
              </div>
              <span className="font-medium text-neutral-900">{service?.name ?? "Home service"}</span>
            </div>
            <div className="text-sm font-semibold text-neutral-900 bg-neutral-50 px-2 py-1 rounded">
              {service ? `from ₹${service.basePrice}` : "Price on inspection"}
            </div>
          </div>
          <p className="text-xs text-neutral-500">
            Compatibility with this service is confirmed by the live matching search.
          </p>
        </motion.div>

        {/* Reviews Preview (live published reviews) */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-neutral-900">Reviews ({rating?.totalReviews ?? 0})</h2>
            <Link href={`/request/providers/${id}/reviews?service=${serviceId}`} className="text-sm text-[#E3B341] font-medium hover:underline">
              See All
            </Link>
          </div>

          {reviewsQuery.isLoading ? (
            <p className="text-sm text-neutral-500">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-neutral-500">No published reviews yet.</p>
          ) : (
          <div className="space-y-4">
            {reviews.slice(0, 3).map((review) => (
              <div key={review.id} className="p-4 rounded-xl border border-neutral-100 bg-neutral-50/50">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-neutral-900">Customer {review.customerId.slice(0, 8)}</span>
                  <span className="text-xs text-neutral-500">{new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                </div>
                <div className="flex gap-1 mb-2">
                  {[...Array(5)].map((_, j) => (
                    <FiStar key={j} className={`w-3.5 h-3.5 ${j < review.rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'}`} />
                  ))}
                </div>
                {review.comment && <p className="text-sm text-neutral-600 line-clamp-2">{review.comment}</p>}
              </div>
            ))}
          </div>
          )}

          <Link href={`/request/providers/${id}/reviews?service=${serviceId}`}>
            <button className="w-full mt-4 py-3 rounded-xl border border-neutral-200 text-neutral-700 font-medium hover:bg-neutral-50 transition-colors">
              See All Reviews
            </button>
          </Link>
        </motion.div>

        {/* Availability (live status only; time slots are not tracked) */}
        <motion.div variants={item} className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-100">
          <h2 className="text-lg font-bold text-neutral-900 mb-2">Availability</h2>
          <p className={`text-sm font-semibold ${available ? "text-green-600" : "text-neutral-500"}`}>
            {available ? "Available now — you can book this provider." : "Currently busy — try again later or pick another provider."}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Time-slot scheduling is not tracked by the backend.</p>
        </motion.div>
      </motion.div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 pb-8 z-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-3">
            <span className="text-sm text-neutral-500">Starting from </span>
            <span className="font-bold text-lg text-neutral-900">
              {service ? `₹${service.basePrice}` : "Price on inspection"}
            </span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push(withFunnelParams("/request/providers/list", funnel))}
              className="flex-1 py-3.5 px-4 rounded-xl border border-neutral-200 text-neutral-700 font-medium flex items-center justify-center gap-2 hover:bg-neutral-50"
            >
              <FiBarChart2 /> All Results
            </button>
            <button 
              onClick={() => router.push(withFunnelParams("/request/booking/confirm", funnel, { provider: id }))}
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
