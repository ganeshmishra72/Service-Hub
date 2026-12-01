"use client";

import { Suspense, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FiArrowLeft, FiStar } from "react-icons/fi";
import { isUuid } from "@/lib/funnel-params";
import { useProviderById } from "@/hooks/ProviderHooks";
import { useProviderRating, useProviderReviews } from "@/hooks/ReviewHooks";

function ProviderReviewsContent() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [starFilter, setStarFilter] = useState<number | null>(null);

  const validId = isUuid(id) ? id : null;
  const profileQuery = useProviderById(validId);
  const ratingQuery = useProviderRating(validId);
  const reviewsQuery = useProviderReviews(validId);

  const name = profileQuery.data
    ? `${profileQuery.data.firstName} ${profileQuery.data.lastName}`.trim() || "Provider"
    : "Provider";
  const rating = ratingQuery.data ?? null;
  const allReviews = useMemo(() => reviewsQuery.data?.content ?? [], [reviewsQuery.data]);
  const reviews = useMemo(
    () => (starFilter ? allReviews.filter((r) => r.rating === starFilter) : allReviews),
    [allReviews, starFilter]
  );

  const distribution = useMemo(() => {
    const dist = rating?.ratingDistribution ?? {};
    const total = rating?.totalReviews ?? 0;
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = Number(dist[stars] ?? dist[String(stars)] ?? 0);
      return {
        stars,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
  }, [rating]);

  if (!validId) {
    return <div className="p-8 text-center text-neutral-500">Invalid provider reference.</div>;
  }

  if (profileQuery.isLoading || ratingQuery.isLoading || reviewsQuery.isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 pb-10">
        <div className="max-w-3xl mx-auto p-6 space-y-3" aria-label="Loading reviews">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="h-4 w-1/3 rounded bg-neutral-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <div className="p-8 text-center">
        <p className="font-bold text-neutral-900">Could not load provider</p>
        <button onClick={() => profileQuery.refetch()} className="mt-4 rounded-xl bg-[#E3C56A] px-5 py-2.5 text-sm font-bold text-white">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-10">
      <div className="max-w-3xl mx-auto bg-white min-h-screen shadow-sm relative pb-10">

        {/* Header */}
        <div className="flex items-center px-4 py-4 border-b border-neutral-100 bg-white sticky top-0 z-10">
          <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full hover:bg-neutral-100 text-neutral-700" aria-label="Go back">
            <FiArrowLeft size={24} />
          </button>
          <h1 className="text-lg font-bold text-neutral-900 ml-2">Reviews · {name}</h1>
        </div>

        <div className="p-6">
          {/* Hero Rating Section (live aggregate) */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 mb-6 flex flex-col items-center">
            <div className="text-[64px] font-bold text-[#E3B341] leading-none mb-2">
              {rating && rating.totalReviews > 0 ? rating.averageRating.toFixed(1) : "—"}
            </div>
            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} className={`w-6 h-6 ${rating && i < Math.round(rating.averageRating) ? 'text-[#E3B341] fill-[#E3B341]' : 'text-neutral-200 fill-neutral-200'}`} />
              ))}
            </div>
            <div className="text-neutral-500 font-medium">({rating?.totalReviews ?? 0} reviews)</div>

            {/* Rating Distribution (live) */}
            <div className="w-full mt-8 space-y-3">
              {distribution.map((dist, i) => (
                <div key={dist.stars} className="flex items-center gap-3">
                  <div className="w-8 text-sm font-medium text-neutral-600 text-right">{dist.stars}★</div>
                  <div className="flex-1 h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${dist.percent}%` }}
                      transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                      className="h-full bg-[#E3C56A] rounded-full"
                    />
                  </div>
                  <div className="w-8 text-sm text-neutral-500">{dist.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Filter Chips (functional client-side filter) */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            {[null, 5, 4, 3].map((s) => (
              <button
                key={s === null ? "all" : s}
                onClick={() => setStarFilter(s)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                  starFilter === s ? "bg-neutral-900 text-white" : "bg-white border border-neutral-200 text-neutral-700"
                }`}
              >
                {s === null ? "All Reviews" : `${s}★ Only`}
              </button>
            ))}
          </div>

          {/* Review Cards (live published reviews) */}
          {reviewsQuery.isError && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 mb-4">
              Reviews are unavailable right now.
              <button onClick={() => reviewsQuery.refetch()} className="ml-2 font-bold underline">Retry</button>
            </div>
          )}
          {!reviewsQuery.isError && reviews.length === 0 && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
              {starFilter ? `No ${starFilter}-star reviews yet.` : "No published reviews yet."}
            </div>
          )}
          <div className="space-y-4">
            {reviews.map((review, i) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(i, 5) * 0.1 }}
                className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-5"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E3C56A] to-[#B8860B] flex items-center justify-center text-white font-bold text-sm shadow-inner">
                      C
                    </div>
                    <div>
                      <div className="font-bold text-neutral-900">Customer {review.customerId.slice(0, 8)}</div>
                      <div className="text-xs text-neutral-500">
                        {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <FiStar key={j} className={`w-4 h-4 ${j < review.rating ? 'text-[#E3B341] fill-[#E3B341]' : 'text-neutral-200 fill-neutral-200'}`} />
                  ))}
                </div>

                {review.comment && (
                  <p className="text-neutral-700 text-sm leading-relaxed mb-4">
                    {review.comment}
                  </p>
                )}

                {review.imageUrls.length > 0 && (
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {review.imageUrls.map((src) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={src}
                        src={src}
                        alt="Review attachment"
                        className="w-20 h-20 rounded-xl object-cover border border-neutral-200"
                      />
                    ))}
                  </div>
                )}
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
