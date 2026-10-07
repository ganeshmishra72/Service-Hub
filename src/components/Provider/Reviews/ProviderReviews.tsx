// components/Provider/Reviews/ProviderReviews.tsx
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiCheckCircle,
  FiCornerDownRight,
  FiEdit3,
  FiEye,
  FiFilter,
  FiMessageSquare,
  FiSend,
  FiStar,
  FiThumbsUp,
  FiUser,
  FiX,
  FiAlertCircle,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import ProviderLayout from "../Layout";
import toast from "react-hot-toast";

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

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: "REV-1042",
    customerName: "Aarav Patel",
    customerAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    jobId: "JOB-9102",
    serviceTitle: "Split AC Deep Cleaning & Copper Pipe Brazing",
    date: "2026-10-06",
    relativeTime: "1 day ago",
    rating: 5,
    tags: ["On-time Arrival", "Polite & Professional", "Clean Work Area"],
    comment:
      "Rahul arrived right on the dot. He diagnosed the gas leak in under 15 minutes, brazed the copper pipe cleanly, and the cooling is now ice-cold. Left the balcony neat and tidy. Highly recommend!",
    providerReply: {
      date: "2026-10-06",
      text: "Thank you so much Aarav! It was a pleasure helping you. Feel free to reach out anytime for seasonal AC maintenance.",
    },
    jobDetails: {
      duration: "2 hours 10 mins",
      amount: 3250,
      address: "Flat 402, Lotus Greens, Sector 78, Noida",
      beforeImage: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=80",
      afterImage: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=300&auto=format&fit=crop&q=80",
    },
  },
  {
    id: "REV-1039",
    customerName: "Pooja Verma",
    customerAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    jobId: "JOB-9098",
    serviceTitle: "Concealed Pipe Hydrostatic Leak Detection",
    date: "2026-10-05",
    relativeTime: "2 days ago",
    rating: 5,
    tags: ["Accurate Diagnostics", "No Mess Left"],
    comment:
      "We had seepage in the master bedroom wall for 3 months. Rahul used moisture detection tools and pinpointed the exact CPVC joint without breaking the Italian marble. Saved us thousands in renovation costs!",
    providerReply: null,
    jobDetails: {
      duration: "1 hour 30 mins",
      amount: 1850,
      address: "Villa 12, Stellar Kings Court, Sector 50, Noida",
      beforeImage: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=300&auto=format&fit=crop&q=80",
      afterImage: "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=300&auto=format&fit=crop&q=80",
    },
  },
  {
    id: "REV-1031",
    customerName: "Vikram Malhotra",
    customerAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    jobId: "JOB-9081",
    serviceTitle: "Main MCB Tripping & Inverter Wiring Overhaul",
    date: "2026-10-04",
    relativeTime: "3 days ago",
    rating: 5,
    tags: ["Safety First", "Knowledgeable"],
    comment:
      "Very knowledgeable electrical pro. Replaced the faulty Schneider MCB and restructured the neutral load so the inverter stops tripping. Fair pricing and transparent billing.",
    providerReply: {
      date: "2026-10-04",
      text: "Appreciate your kind feedback Vikram. Always glad to ensure your electrical board is safe and load-balanced.",
    },
    jobDetails: {
      duration: "1 hour 45 mins",
      amount: 2200,
      address: "Tower 4, Mahagun Moderne, Sector 78, Noida",
      beforeImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=300&auto=format&fit=crop&q=80",
      afterImage: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300&auto=format&fit=crop&q=80",
    },
  },
  {
    id: "REV-1025",
    customerName: "Meenakshi Sundaram",
    customerAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80",
    jobId: "JOB-9062",
    serviceTitle: "Bathroom Shower Diverter & Jaquar Spindle Fitting",
    date: "2026-10-01",
    relativeTime: "6 days ago",
    rating: 4,
    tags: ["Prompt Response"],
    comment:
      "Good work on the bathroom diverter. The only reason for 4 stars instead of 5 is that he had to go to the local hardware shop to procure the specific Jaquar cartridge which took an extra 25 minutes, but the plumbing itself is flawless.",
    providerReply: null,
    jobDetails: {
      duration: "1 hour 15 mins",
      amount: 1450,
      address: "B-103, ATS Greens Village, Sector 93A, Noida",
    },
  },
  {
    id: "REV-1018",
    customerName: "Ananya Deshmukh",
    customerAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
    jobId: "JOB-9041",
    serviceTitle: "Kitchen Modular Cabinet Hinge & Soft-close Fix",
    date: "2026-09-28",
    relativeTime: "9 days ago",
    rating: 5,
    tags: ["Master Craftsmanship", "Attention to Detail"],
    comment:
      "Fixed all sagging cabinet shutters effortlessly. The soft-close hinges feel like brand new factory fitted. Rahul is very courteous and polite.",
    providerReply: {
      date: "2026-09-28",
      text: "Thank you Ananya! Happy to help bring your modular kitchen shutters back to smooth alignment.",
    },
    jobDetails: {
      duration: "1 hour 20 mins",
      amount: 1650,
      address: "Flat 804, Eldeco Utopia, Sector 93A, Noida",
    },
  },
];

const RATING_BREAKDOWN = [
  { star: 5, count: 98, percentage: 76 },
  { star: 4, count: 20, percentage: 16 },
  { star: 3, count: 6, percentage: 5 },
  { star: 2, count: 3, percentage: 2 },
  { star: 1, count: 1, percentage: 1 },
];

const QUICK_REPLY_TEMPLATES = [
  "Thank you for your generous feedback! Glad we could solve the problem quickly and cleanly.",
  "We truly appreciate your review! Always happy to assist with any future service or maintenance.",
  "Thank you so much! Customer satisfaction and safety are always our topmost priorities.",
  "We appreciate the constructive note. We will make sure to carry all spare sizes in our pro kit going forward!",
];

export default function ProviderReviews() {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [sortOrder, setSortOrder] = useState<"recent" | "highest" | "lowest">("recent");

  // Reply Modal State
  const [replyingToReview, setReplyingToReview] = useState<ReviewItem | null>(null);
  const [replyText, setReplyText] = useState("");

  // Details Modal State
  const [detailsModalReview, setDetailsModalReview] = useState<ReviewItem | null>(null);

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

  const handleOpenReplyModal = (review: ReviewItem) => {
    setReplyingToReview(review);
    setReplyText(review.providerReply?.text || "");
  };

  const handleSaveReply = () => {
    if (!replyingToReview) return;
    if (!replyText.trim()) {
      toast.error("Please enter a reply message");
      return;
    }

    setReviews((prev) =>
      prev.map((r) =>
        r.id === replyingToReview.id
          ? {
              ...r,
              providerReply: {
                date: "Today",
                text: replyText.trim(),
              },
            }
          : r
      )
    );

    toast.success("Your reply was published successfully!");
    setReplyingToReview(null);
    setReplyText("");
  };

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
                4.88 ★ Top Pro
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
              onChange={(e) => setSortOrder(e.target.value as any)}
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
              4.88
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
              Based on 128 verified customer ratings
            </p>
            <p className="mt-1 text-xs text-emerald-600 font-medium">
              ★ 98% 4-star and 5-star ratings (Top 5% of ServiceHub pros)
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
              {RATING_BREAKDOWN.map((b) => (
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
            {displayedReviews.map((review) => (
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

                {/* Action buttons: Reply CTA & Details */}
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

                  <Button
                    onClick={() => handleOpenReplyModal(review)}
                    size="xs"
                    variant="outline"
                    className="gap-1 rounded-lg border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                  >
                    <FiMessageSquare className="h-3.5 w-3.5" />
                    {review.providerReply ? "Edit Reply" : "Reply to Customer"}
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* MODAL: REPLY TO REVIEW */}
        <AnimatePresence>
          {replyingToReview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between border-b pb-3 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                      <FiMessageSquare className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold">Reply to Customer</h3>
                      <p className="text-xs text-slate-500">
                        {replyingToReview.customerName} ({replyingToReview.jobId})
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setReplyingToReview(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  {/* Customer Quote */}
                  <div className="rounded-2xl bg-slate-50 p-3 text-slate-600 dark:bg-neutral-800/50 dark:text-neutral-300">
                    <p className="font-semibold text-slate-800 dark:text-white">
                      Customer Review:
                    </p>
                    <p className="mt-1 italic">"{replyingToReview.comment}"</p>
                  </div>

                  {/* Quick preset templates */}
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Quick Response Templates:
                    </label>
                    <div className="mt-2 space-y-1.5">
                      {QUICK_REPLY_TEMPLATES.map((tmpl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setReplyText(tmpl)}
                          className="w-full text-left rounded-xl border border-slate-100 bg-slate-50/70 p-2 text-[11px] text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-white/5 dark:bg-neutral-800/40 dark:text-neutral-300"
                        >
                          "{tmpl}"
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Response Textarea */}
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-neutral-300">
                      Your Response Message:
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Type a polite and professional response..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-neutral-800"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    onClick={() => setReplyingToReview(null)}
                    variant="ghost"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveReply}
                    size="sm"
                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    <FiSend className="mr-1.5 h-3.5 w-3.5" />
                    Publish Reply
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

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
