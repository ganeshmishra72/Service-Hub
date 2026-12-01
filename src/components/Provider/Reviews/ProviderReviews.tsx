// components/Provider/Reviews/ProviderReviews.tsx
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheckCircle,
  FiCornerDownRight,
  FiEye,
  FiStar,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "../Layout";
import { EmptyNoReviewsState, ErrorState, SkeletonList } from "../Common/StateViews";
import { useMyProviderProfile } from "@/hooks/ProviderHooks";
import { useProviderRating, useProviderReviews } from "@/hooks/ReviewHooks";
import type { ReviewResponse } from "@/types/review";

export interface ReviewItem {
  id: string;
  customerName: string;
  customerAvatar?: string;
  jobId: string;
  serviceTitle: string;
  date: string;
  relativeTime: string;
  rating: number; // 1 to 5
  tags: string[];
  comment: string;
  providerReply?: {
    date: string;
    text: string;
  } | null;
  jobDetails: {
    duration: string;
    amount: number;
    address: string;
    beforeImage?: string;
    afterImage?: string;
  };
}







function toReviewItem(review: ReviewResponse): ReviewItem {
  const created = new Date(review.createdAt);
  return {
    id: review.id,
    customerName: `Customer ${review.customerId.slice(0, 8)}`,
    jobId: review.bookingId.slice(0, 8).toUpperCase(),
    serviceTitle: `Service ${review.serviceId.slice(0, 8)}`,
    date: Number.isNaN(created.getTime())
      ? review.createdAt
      : created.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    relativeTime: timeAgo(review.createdAt),
    rating: review.rating,
    tags: [],
    comment: review.comment || "No comment provided.",
    providerReply: null,
    jobDetails: {
      duration: "—",
      amount: 0,
      address: "—",
    },
  };
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function ProviderReviews() {
  const profileQuery = useMyProviderProfile();
  const providerId = profileQuery.data?.id ?? null;
  const ratingQuery = useProviderRating(providerId);
  const reviewsQuery = useProviderReviews(providerId);

  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [sortOrder, setSortOrder] = useState<"recent" | "highest" | "lowest">("recent");

  // Details Modal State
  const [detailsModalReview, setDetailsModalReview] = useState<ReviewItem | null>(null);

  const reviews = useMemo<ReviewItem[]>(
    () => (reviewsQuery.data?.content ?? []).map(toReviewItem),
    [reviewsQuery.data]
  );

  const averageRating = ratingQuery.data?.averageRating ?? 0;
  const totalReviews = ratingQuery.data?.totalReviews ?? 0;
  const distribution = useMemo(() => {
    const dist = ratingQuery.data?.ratingDistribution ?? {};
    return [5, 4, 3, 2, 1].map((star) => {
      const count = Number(dist[star] ?? dist[String(star)] ?? 0);
      return {
        star,
        count,
        percentage: totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0,
      };
    });
  }, [ratingQuery.data, totalReviews]);

  // Filtered & Sorted Reviews
  const displayedReviews = useMemo(() => {
    let result = [...reviews];
    if (starFilter !== null) {
      result = result.filter((r) => r.rating === starFilter);
    }
    if (sortOrder === "recent") {
      result.sort((a, b) => (a.date < b.date ? 1 : -1));
    } else if (sortOrder === "highest") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortOrder === "lowest") {
      result.sort((a, b) => a.rating - b.rating);
    }
    return result;
  }, [reviews, starFilter, sortOrder]);

  const isLoading = profileQuery.isLoading || ratingQuery.isLoading || reviewsQuery.isLoading;
  const isError = profileQuery.isError || ratingQuery.isError || reviewsQuery.isError;
  const refetchAll = () => {
    profileQuery.refetch();
    ratingQuery.refetch();
    reviewsQuery.refetch();
  };

  if (isLoading) {
    return (
      <ProviderLayout>
        <SkeletonList count={3} />
      </ProviderLayout>
    );
  }

  if (isError) {
    return (
      <ProviderLayout>
        <ErrorState
          title="Could not load reviews"
          description="The review service is unreachable. Check that the backend is running and try again."
          errorCode="ERR_REVIEWS_UNAVAILABLE"
          onRetry={refetchAll}
        />
      </ProviderLayout>
    );
  }

  return (
    <ProviderLayout>
      <div className="flex flex-col gap-6 lg:gap-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Customer Ratings & Reviews
              </h1>
              <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                {averageRating.toFixed(2)} ★ {totalReviews > 0 ? "Rated Pro" : "No ratings yet"}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
              Read verified feedback from completed jobs and reply to customer testimonials.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Sort by:</span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "recent" | "highest" | "lowest")}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-neutral-800"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rating</option>
              <option value="lowest">Lowest Rating</option>
            </select>
          </div>
        </div>

        {/* OVERALL RATING & DISTRIBUTION CARDS */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Overall Rating Card */}
          <Card className="flex flex-col items-center justify-center rounded-3xl border-slate-200/80 bg-white/80 p-8 text-center shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <span className="text-5xl font-black text-slate-900 dark:text-white">
              {totalReviews > 0 ? averageRating.toFixed(2) : "—"}
            </span>
            <div className="my-2 flex items-center justify-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <FiStar
                  key={i}
                  className="h-5 w-5 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-neutral-300">
              {totalReviews > 0
                ? `Based on ${totalReviews} verified customer rating${totalReviews === 1 ? "" : "s"}`
                : "No verified ratings yet"}
            </p>
          </Card>

          {/* Rating Distribution Breakdown */}
          <Card className="rounded-3xl border-slate-200/80 bg-white/80 p-6 shadow-sm lg:col-span-2 dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Rating Distribution
              </h3>
              {starFilter !== null && (
                <button
                  onClick={() => setStarFilter(null)}
                  className="text-xs font-medium text-indigo-600 underline"
                >
                  Clear filter (Showing {starFilter}★)
                </button>
              )}
            </div>

            <div className="mt-4 space-y-2.5">
              {distribution.map((b) => (
                <button
                  key={b.star}
                  type="button"
                  onClick={() =>
                    setStarFilter(starFilter === b.star ? null : b.star)
                  }
                  className={`group flex w-full items-center gap-3 rounded-xl p-1.5 transition text-xs ${
                    starFilter === b.star
                      ? "bg-indigo-50 dark:bg-indigo-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-neutral-800/40"
                  }`}
                >
                  <span className="flex w-12 items-center gap-1 font-bold text-slate-700 dark:text-neutral-300">
                    {b.star} <FiStar className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  </span>

                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                    <div
                      style={{ width: `${b.percentage}%` }}
                      className="h-full rounded-full bg-amber-400 transition-all duration-300 group-hover:bg-amber-500"
                    />
                  </div>

                  <span className="w-16 text-right font-medium text-slate-500 dark:text-neutral-400">
                    {b.count} ({b.percentage}%)
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* CUSTOMER REVIEWS LIST */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">
              Customer Testimonials ({displayedReviews.length})
            </h3>
            <span className="text-xs text-slate-400">
              Only verified customer bookings can leave reviews
            </span>
          </div>

          <div className="space-y-4">
            {displayedReviews.length === 0 ? (
              <EmptyNoReviewsState />
            ) : (
            displayedReviews.map((review) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm transition hover:border-slate-300 dark:border-white/10 dark:bg-neutral-900/80"
              >
                {/* Header row: Customer, Service, Date, Stars */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-3">
                    {review.customerAvatar ? (
                      <img
                        src={review.customerAvatar}
                        alt={review.customerName}
                        className="h-11 w-11 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                      />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 font-bold text-indigo-700">
                        {review.customerName[0]}
                      </span>
                    )}

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {review.customerName}
                        </h4>
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <FiCheckCircle className="h-3 w-3" /> Verified Order
                        </span>
                      </div>
                      <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        Service: {review.serviceTitle}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Reviewed on {review.date} ({review.relativeTime}) • {review.jobId}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200 dark:text-neutral-700"
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-xs font-bold text-slate-700 dark:text-neutral-300">
                      {review.rating}.0
                    </span>
                  </div>
                </div>

                {/* Sentiment tags */}
                {review.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {review.tags.map((tag) => (
                      <Badge
                        key={tag}
                        className="bg-slate-100 text-[10px] font-medium text-slate-600 hover:bg-slate-100 dark:bg-neutral-800 dark:text-neutral-300"
                      >
                        ✓ {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Review Text */}
                <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-neutral-200">
                  "{review.comment}"
                </p>

                {/* Provider Reply Box if present */}
                {review.providerReply && (
                  <div className="mt-4 rounded-2xl border-l-4 border-indigo-600 bg-indigo-50/60 p-3.5 text-xs text-indigo-950 dark:bg-indigo-950/20 dark:text-indigo-200">
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1">
                        <FiCornerDownRight className="h-3.5 w-3.5" /> Your Response
                      </span>
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400">
                        {review.providerReply.date}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-neutral-300">
                      {review.providerReply.text}
                    </p>
                  </div>
                )}

                {/* Action buttons: Details (replies are not supported by the backend) */}
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-white/5">
                  <Button
                    onClick={() => setDetailsModalReview(review)}
                    variant="ghost"
                    size="xs"
                    className="gap-1 rounded-lg text-slate-500 hover:text-slate-900"
                  >
                    <FiEye className="h-3.5 w-3.5" />
                    Review Details
                  </Button>
                </div>
              </motion.div>
            ))
            )}
          </div>
        </div>

        {/* MODAL: VIEW FULL REVIEW & JOB DETAILS */}
        <AnimatePresence>
          {detailsModalReview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <h3 className="text-base font-bold">Review Context & Details</h3>
                  <button
                    onClick={() => setDetailsModalReview(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-neutral-800/50">
                    <p className="font-bold text-slate-900 dark:text-white">
                      Job Summary
                    </p>
                    <div className="mt-2 space-y-1">
                      <p>
                        <span className="text-slate-400">Job ID:</span>{" "}
                        <span className="font-semibold">{detailsModalReview.jobId}</span>
                      </p>
                      <p>
                        <span className="text-slate-400">Service:</span>{" "}
                        <span className="font-semibold">{detailsModalReview.serviceTitle}</span>
                      </p>
                      <p>
                        <span className="text-slate-400">Location:</span>{" "}
                        <span>{detailsModalReview.jobDetails.address}</span>
                      </p>
                      <p>
                        <span className="text-slate-400">Total Billed:</span>{" "}
                        <span className="font-bold text-emerald-600">
                          ₹{detailsModalReview.jobDetails.amount}
                        </span>
                      </p>
                    </div>
                  </div>

                  {detailsModalReview.jobDetails.beforeImage && (
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        Work Verification Photos
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <img
                          src={detailsModalReview.jobDetails.beforeImage}
                          alt="Before"
                          className="h-28 w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                        />
                        <img
                          src={detailsModalReview.jobDetails.afterImage}
                          alt="After"
                          className="h-28 w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <Button
                    onClick={() => setDetailsModalReview(null)}
                    size="sm"
                    className="bg-indigo-600 text-white"
                  >
                    Done
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </ProviderLayout>
  );
}
