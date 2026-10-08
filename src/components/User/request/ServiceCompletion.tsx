"use client";

import React, { Suspense, useState, useRef } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowLeft,
  FiStar,
  FiCheckCircle,
  FiCheck,
  FiDownload,
  FiShare2,
  FiUploadCloud,
  FiImage,
  FiDollarSign,
  FiShield,
  FiAlertTriangle,
  FiHelpCircle,
  FiCopy,
  FiThumbsUp,
  FiMessageSquare,
  FiFileText,
  FiLock,
  FiX,
  FiCreditCard,
  FiSmartphone,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiUser,
  FiTool,
} from "react-icons/fi";
import { MdOutlinePayment, MdAccountBalanceWallet } from "react-icons/md";
import { PROVIDERS } from "@/lib/providers-data";

// Mock Before / After Photos Data
const PHOTO_COMPARISONS = [
  {
    id: "coil",
    title: "Evaporator Coil & Cooling Fins",
    description: "Deep jet foam wash to remove clogged fungal dust & restore cooling airflow",
    beforeText: "Heavily clogged with black grease & grime",
    afterText: "Sanitised aluminum fins, 100% airflow restored",
    beforeBg: "from-zinc-700 via-neutral-800 to-stone-900",
    afterBg: "from-cyan-600 via-teal-600 to-emerald-700",
    beforeIcon: "🌫️",
    afterIcon: "✨",
  },
  {
    id: "filter",
    title: "Air Intake Mesh Filters",
    description: "High-pressure wash & antibacterial coating applied",
    beforeText: "Choked filter netting causing weak blower speed",
    afterText: "Crystal clear dust-free mesh netting",
    beforeBg: "from-stone-800 via-zinc-800 to-neutral-900",
    afterBg: "from-blue-600 via-indigo-600 to-cyan-600",
    beforeIcon: "🕸️",
    afterIcon: "❄️",
  },
  {
    id: "tray",
    title: "Condensate Drain Tray & Pipe",
    description: "Cleared stagnant water blockage preventing indoor leakage",
    beforeText: "Algae slime causing indoor water leakage",
    afterText: "Flushed drain pipe with smooth gravity flow",
    beforeBg: "from-amber-950 via-neutral-900 to-stone-900",
    afterBg: "from-emerald-700 via-teal-700 to-sky-700",
    beforeIcon: "💧",
    afterIcon: "🌊",
  },
];

const SUGGESTED_TAGS = [
  "⚡ Punctual & On Time",
  "🛠️ Skilled & Expert",
  "🧹 Cleaned Workspace",
  "💬 Polite & Respectful",
  "💯 Transparent Pricing",
  "❄️ Cooling Restored Like New",
  "🛡️ Followed Safety Protocols",
];

const ISSUE_CATEGORIES = [
  "Quality of service issue",
  "Overcharged / unexpected charges",
  "Water leakage still persisting",
  "Damage to appliance or wall",
  "Technician left workspace dirty",
  "Unprofessional technician behaviour",
  "Other issue",
];

function ServiceCompletionContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const bookingId = (params?.id as string) || "SH4X2A9Z";

  const providerId = searchParams.get("provider") || "p1";
  const provider = PROVIDERS.find((p) => p.id === providerId) || PROVIDERS[0];

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<"photos" | "bill" | "review" | "problem">("photos");

  // Before/After interactive comparison
  const [selectedComparison, setSelectedComparison] = useState(0);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [comparisonMode, setComparisonMode] = useState<"slider" | "side_by_side">("slider");

  // Customer photo upload state
  const [customerPhotos, setCustomerPhotos] = useState<string[]>([
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=60",
  ]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Billing & Payment States
  const [isPaid, setIsPaid] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"upi" | "card" | "wallet" | "cash">("upi");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [copiedTxn, setCopiedTxn] = useState(false);

  // Rating & Review States
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["⚡ Punctual & On Time", "❄️ Cooling Restored Like New"]);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Report Problem States
  const [selectedIssueCategory, setSelectedIssueCategory] = useState(ISSUE_CATEGORIES[0]);
  const [problemDescription, setProblemDescription] = useState("");
  const [problemEvidenceFiles, setProblemEvidenceFiles] = useState<string[]>([]);
  const [problemSubmitted, setProblemSubmitted] = useState(false);
  const [complaintTicketId, setComplaintTicketId] = useState("");

  // Bill items calculation
  const billItems = {
    serviceCharge: 399,
    materials: [
      { name: "Heavy Duty Capacitor (35μF)", price: 450 },
      { name: "Flaring Nut & Brass Union Joint", price: 120 },
    ],
    materialsTotal: 570,
    additionalCharges: 199, // Antimicrobial Deep Jet Wash
    discount: 150, // FIRST50 promo code
    taxRate: 0.18,
  };

  const subtotalBeforeTax =
    billItems.serviceCharge + billItems.materialsTotal + billItems.additionalCharges - billItems.discount;
  const taxes = Math.round(subtotalBeforeTax * billItems.taxRate);
  const grandTotal = subtotalBeforeTax + taxes;

  const handleSimulatePayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setIsPaid(true);
      setActiveTab("review"); // Guide user seamlessly to review after paying
    }, 1500);
  };

  const handleCopyTxn = () => {
    navigator.clipboard.writeText("TXN-984210984SH");
    setCopiedTxn(true);
    setTimeout(() => setCopiedTxn(false), 2000);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmitReview = () => {
    setReviewSubmitted(true);
  };

  const handleSubmitProblem = () => {
    const randomTicket = "TKT-" + Math.floor(100000 + Math.random() * 900000);
    setComplaintTicketId(randomTicket);
    setProblemSubmitted(true);
  };

  const getRatingLabel = (score: number) => {
    switch (score) {
      case 1:
        return "Poor — Service did not meet expectations";
      case 2:
        return "Fair — Room for improvement";
      case 3:
        return "Good — Satisfactory service";
      case 4:
        return "Very Good — Great quality & professional";
      case 5:
        return "Exceptional! — Top-tier workmanship! 🎉";
      default:
        return "Select your rating";
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 pb-28">
      {/* ======================= TOP NAVIGATION HEADER ======================= */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-2xl border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-neutral-50 transition-colors"
              aria-label="Back"
            >
              <FiArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Service Completed
                </span>
                <span className="text-xs text-neutral-400 font-semibold">• {bookingId}</span>
              </div>
              <h1 className="text-base font-extrabold text-neutral-900 leading-tight">Service Completion & Bill</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("problem")}
              className="flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-xl transition-colors"
            >
              <FiAlertTriangle size={14} />
              <span>Report Issue</span>
            </button>
          </div>
        </div>
      </header>

      {/* ======================= HERO COMPLETION BANNER ======================= */}
      <div className="max-w-3xl mx-auto px-4 pt-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white rounded-3xl p-5 shadow-xl relative overflow-hidden"
        >
          {/* Subtle gold decorative glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#E3C56A]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${provider.avatarBg} flex items-center justify-center text-white font-black text-xl shadow-lg border-2 border-white/20 shrink-0`}
              >
                {provider.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-white">{provider.name}</h2>
                  <span className="text-[11px] bg-[#E3C56A] text-[#96730B] font-extrabold px-2 py-0.5 rounded-full">
                    ★ {provider.rating}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 mt-0.5">{provider.specialty} • AC Regular Service</p>
                <p className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1">
                  <FiCheckCircle size={12} /> Work inspected & approved at 12:02 PM
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
              <span className="text-xs text-neutral-400">Total Bill</span>
              <span className="text-2xl font-black text-[#E3C56A]">₹{grandTotal}</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                  isPaid ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {isPaid ? "✓ Paid in Full" : "Payment Pending"}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ======================= NAVIGATION TABS ======================= */}
      <div className="max-w-3xl mx-auto px-4 mt-4">
        <div className="bg-white p-1.5 rounded-2xl border border-neutral-200/80 shadow-sm flex items-center gap-1">
          {[
            { id: "photos", label: "Before / After", icon: <FiImage size={15} /> },
            { id: "bill", label: "Final Bill & Pay", icon: <FiDollarSign size={15} /> },
            { id: "review", label: "Rate & Review", icon: <FiStar size={15} /> },
            { id: "problem", label: "Report Problem", icon: <FiAlertTriangle size={15} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-[#E3C56A] text-[#96730B] shadow-sm shadow-[#E3C56A]/20"
                  : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ======================= TAB 1: BEFORE / AFTER PHOTOS ======================= */}
      {activeTab === "photos" && (
        <div className="max-w-3xl mx-auto px-4 mt-4 space-y-4">
          {/* Comparison Mode & Item Switcher */}
          <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-black text-neutral-900 text-lg flex items-center gap-2">
                  <span>📸 Service Proof: Before & After</span>
                  <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    Verified
                  </span>
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Technician photographed the appliance before and after completing servicing
                </p>
              </div>

              {/* Mode Toggle */}
              <div className="flex bg-neutral-100 p-1 rounded-xl self-start sm:self-auto border border-neutral-200">
                <button
                  onClick={() => setComparisonMode("slider")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    comparisonMode === "slider" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"
                  }`}
                >
                  Slider View
                </button>
                <button
                  onClick={() => setComparisonMode("side_by_side")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    comparisonMode === "side_by_side" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"
                  }`}
                >
                  Side by Side
                </button>
              </div>
            </div>

            {/* Checklist Tabs for different parts */}
            <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
              {PHOTO_COMPARISONS.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedComparison(idx)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 border transition-all ${
                    selectedComparison === idx
                      ? "bg-neutral-900 text-white border-neutral-900 shadow-sm"
                      : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>

            {/* Active Comparison Viewer */}
            <div className="mt-4">
              {comparisonMode === "slider" ? (
                /* Interactive Slider Component */
                <div className="relative rounded-2xl overflow-hidden aspect-[16/10] sm:aspect-[16/9] shadow-inner select-none border border-neutral-200">
                  {/* Before View (Full background) */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${PHOTO_COMPARISONS[selectedComparison].beforeBg} flex flex-col justify-between p-6 text-white`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="bg-rose-600/90 backdrop-blur-md text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                        BEFORE SERVICE
                      </span>
                      <span className="text-3xl">{PHOTO_COMPARISONS[selectedComparison].beforeIcon}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-neutral-200">
                        {PHOTO_COMPARISONS[selectedComparison].beforeText}
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-1">Photo captured at 11:20 AM</p>
                    </div>
                  </div>

                  {/* After View (Clipped by slider position) */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${PHOTO_COMPARISONS[selectedComparison].afterBg} flex flex-col justify-between p-6 text-white overflow-hidden`}
                    style={{ clipPath: `polygon(${sliderPosition}% 0, 100% 0, 100% 100%, ${sliderPosition}% 100%)` }}
                  >
                    <div className="flex justify-between items-start">
                      <span />
                      <div className="flex items-center gap-2">
                        <span className="text-3xl">{PHOTO_COMPARISONS[selectedComparison].afterIcon}</span>
                        <span className="bg-emerald-600/90 backdrop-blur-md text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                          AFTER SERVICE
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-neutral-100">
                        {PHOTO_COMPARISONS[selectedComparison].afterText}
                      </p>
                      <p className="text-[11px] text-emerald-200 mt-1">Inspected & cleared at 12:00 PM</p>
                    </div>
                  </div>

                  {/* Vertical Dividing Line & Handle */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
                    style={{ left: `${sliderPosition}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center text-neutral-800 text-xs font-black border-2 border-neutral-300">
                      ↔
                    </div>
                  </div>

                  {/* Invisible Range Input for dragging slider */}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderPosition}
                    onChange={(e) => setSliderPosition(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
                    aria-label="Before after comparison slider"
                  />
                </div>
              ) : (
                /* Side by Side Cards View */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Before Card */}
                  <div
                    className={`rounded-2xl p-5 bg-gradient-to-br ${PHOTO_COMPARISONS[selectedComparison].beforeBg} text-white shadow-md flex flex-col justify-between min-h-[220px]`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="bg-rose-600/90 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        BEFORE
                      </span>
                      <span className="text-2xl">{PHOTO_COMPARISONS[selectedComparison].beforeIcon}</span>
                    </div>
                    <div className="mt-8">
                      <h4 className="font-bold text-sm text-white">Initial Condition</h4>
                      <p className="text-xs text-neutral-300 mt-1">
                        {PHOTO_COMPARISONS[selectedComparison].beforeText}
                      </p>
                      <span className="text-[10px] text-neutral-400 mt-2 block">Captured 11:20 AM</span>
                    </div>
                  </div>

                  {/* After Card */}
                  <div
                    className={`rounded-2xl p-5 bg-gradient-to-br ${PHOTO_COMPARISONS[selectedComparison].afterBg} text-white shadow-md flex flex-col justify-between min-h-[220px]`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="bg-emerald-600/90 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        AFTER
                      </span>
                      <span className="text-2xl">{PHOTO_COMPARISONS[selectedComparison].afterIcon}</span>
                    </div>
                    <div className="mt-8">
                      <h4 className="font-bold text-sm text-white">Finished Work</h4>
                      <p className="text-xs text-emerald-100 mt-1">
                        {PHOTO_COMPARISONS[selectedComparison].afterText}
                      </p>
                      <span className="text-[10px] text-emerald-200 mt-2 block">Inspected 12:00 PM</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="text-center text-xs text-neutral-400 mt-3">
              💡 {comparisonMode === "slider" ? "Drag the slider left or right to inspect the difference" : "Both photos verified by Service Hub AI inspection protocol"}
            </p>
          </div>

          {/* Customer Self-Verification Upload Card */}
          <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
                <FiUploadCloud className="text-[#B8860B]" /> Upload Your Own Photo / Proof (Optional)
              </h4>
              <span className="text-xs text-neutral-400">{customerPhotos.length}/3 photos</span>
            </div>
            <p className="text-xs text-neutral-500 mb-4">
              Take a photo of your working AC cooling down your room or save it for warranty protection.
            </p>

            <div className="grid grid-cols-3 gap-3">
              {customerPhotos.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border border-neutral-200 group">
                  <div className="w-full h-full bg-gradient-to-br from-neutral-200 to-neutral-300 flex items-center justify-center text-2xl">
                    📸
                  </div>
                  <button
                    onClick={() => setCustomerPhotos(customerPhotos.filter((_, idx) => idx !== i))}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors"
                  >
                    <FiX size={12} />
                  </button>
                  <span className="absolute bottom-1 left-2 text-[9px] font-bold text-neutral-700 bg-white/90 px-1 rounded">
                    Photo {i + 1}
                  </span>
                </div>
              ))}

              {customerPhotos.length < 3 && (
                <button
                  onClick={() => {
                    setCustomerPhotos([
                      ...customerPhotos,
                      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60",
                    ]);
                  }}
                  className="aspect-square rounded-2xl border-2 border-dashed border-neutral-300 hover:border-[#E3C56A] hover:bg-[#FBF3DE]/30 transition-all flex flex-col items-center justify-center gap-1.5 text-neutral-500"
                >
                  <FiUploadCloud size={20} className="text-[#B8860B]" />
                  <span className="text-[11px] font-bold">Add Photo</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick CTA to Bill */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab("bill")}
            className="w-full bg-[#E3C56A] text-[#96730B] py-4 rounded-2xl font-black text-sm shadow-md shadow-[#E3C56A]/20 flex items-center justify-center gap-2"
          >
            <span>Proceed to Final Bill & Payment</span>
            <span>→</span>
          </motion.button>
        </div>
      )}

      {/* ======================= TAB 2: FINAL BILL & PAYMENT ======================= */}
      {activeTab === "bill" && (
        <div className="max-w-3xl mx-auto px-4 mt-4 space-y-4">
          {/* Detailed Itemized Invoice Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/80 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-black text-neutral-900 text-lg">Detailed Service Invoice</h3>
                <p className="text-xs text-neutral-400 mt-0.5">Booking Ref: {bookingId}</p>
              </div>
              <button
                onClick={() => setShowReceiptModal(true)}
                className="flex items-center gap-1 text-xs font-bold text-[#B8860B] bg-[#FBF3DE] px-3 py-1.5 rounded-xl border border-[#E3C56A]/30"
              >
                <FiDownload size={13} />
                <span>Download Invoice</span>
              </button>
            </div>

            {/* Line items list */}
            <div className="divide-y divide-neutral-100 mt-4 text-sm">
              {/* Base Service */}
              <div className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-bold text-neutral-900">AC Regular Servicing & Diagnostic</p>
                  <p className="text-xs text-neutral-400">Fixed labour charge & unit check</p>
                </div>
                <span className="font-bold text-neutral-900">₹{billItems.serviceCharge}</span>
              </div>

              {/* Spare Parts / Materials */}
              <div className="py-3">
                <div className="flex justify-between items-center mb-1">
                  <p className="font-bold text-neutral-900">Materials & Spare Parts</p>
                  <span className="font-bold text-neutral-900">₹{billItems.materialsTotal}</span>
                </div>
                <div className="space-y-1 pl-3 border-l-2 border-[#E3C56A] mt-2">
                  {billItems.materials.map((m, i) => (
                    <div key={i} className="flex justify-between text-xs text-neutral-600">
                      <span>• {m.name}</span>
                      <span>₹{m.price}</span>
                    </div>
                  ))}
                  <p className="text-[10px] text-emerald-600 font-semibold mt-1">
                    ✓ 6-Month Replacement Warranty Included on Spares
                  </p>
                </div>
              </div>

              {/* Additional Services */}
              <div className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-bold text-neutral-900">Antimicrobial Deep Jet Wash Foam</p>
                  <p className="text-xs text-neutral-400">Additional sanitization addon requested on site</p>
                </div>
                <span className="font-bold text-neutral-900">₹{billItems.additionalCharges}</span>
              </div>

              {/* Discounts */}
              <div className="py-3 flex justify-between items-center text-emerald-600">
                <div>
                  <p className="font-bold flex items-center gap-1">
                    <span>Discount (Promo: FIRST50)</span>
                  </p>
                  <p className="text-xs text-emerald-500">Service Hub welcome incentive applied</p>
                </div>
                <span className="font-bold">-₹{billItems.discount}</span>
              </div>

              {/* Taxes */}
              <div className="py-3 flex justify-between items-center text-neutral-600">
                <div>
                  <p className="font-medium">GST & Govt Taxes (18%)</p>
                  <p className="text-xs text-neutral-400">CGST (9%) + SGST (9%)</p>
                </div>
                <span className="font-semibold text-neutral-900">₹{taxes}</span>
              </div>
            </div>

            {/* Total Highlight */}
            <div className="mt-4 pt-4 border-t-2 border-neutral-900 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-extrabold text-neutral-400 tracking-wider">Final Amount</p>
                <p className="text-3xl font-black text-neutral-900">₹{grandTotal}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                  <FiShield size={12} /> 30-Day Moneyback Guarantee
                </span>
                <p className="text-[11px] text-neutral-400 mt-1">No hidden fees or cash surcharges</p>
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/80 shadow-sm">
            <h3 className="font-black text-neutral-900 text-lg mb-1 flex items-center gap-2">
              <MdOutlinePayment className="text-[#B8860B]" /> Select Payment Method
            </h3>
            <p className="text-xs text-neutral-500 mb-4">Choose how you would like to settle the final bill</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: "upi", label: "UPI", desc: "GPay / PhonePe", icon: <FiSmartphone size={18} /> },
                { id: "card", label: "Card", desc: "Credit / Debit", icon: <FiCreditCard size={18} /> },
                { id: "wallet", label: "Wallet", desc: "Service Hub Pay", icon: <MdAccountBalanceWallet size={18} /> },
                { id: "cash", label: "Cash", desc: "Pay to Tech", icon: <FiDollarSign size={18} /> },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedPaymentMethod(m.id as typeof selectedPaymentMethod)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    selectedPaymentMethod === m.id
                      ? "border-[#E3C56A] bg-[#FBF3DE] ring-2 ring-[#E3C56A]/20"
                      : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${
                      selectedPaymentMethod === m.id ? "bg-[#E3C56A] text-[#96730B]" : "bg-white text-neutral-700"
                    }`}
                  >
                    {m.icon}
                  </div>
                  <p className="font-extrabold text-xs text-neutral-900">{m.label}</p>
                  <p className="text-[10px] text-neutral-500 mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>

            {/* Pay Now Button / Status */}
            <div className="mt-6">
              {!isPaid ? (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isProcessingPayment}
                  onClick={handleSimulatePayment}
                  className="w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] hover:brightness-105 text-white py-4 rounded-2xl font-black text-base shadow-lg shadow-[#E3C56A]/20 flex items-center justify-center gap-2"
                >
                  {isProcessingPayment ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing Secure Payment...</span>
                    </div>
                  ) : (
                    <>
                      <FiLock size={16} />
                      <span>Pay ₹{grandTotal} with {selectedPaymentMethod.toUpperCase()}</span>
                    </>
                  )}
                </motion.button>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                      <FiCheck size={20} strokeWidth={3} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-emerald-950">Payment Completed!</h4>
                      <p className="text-xs text-emerald-700">₹{grandTotal} settled via {selectedPaymentMethod.toUpperCase()}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowReceiptModal(true)}
                    className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950"
                  >
                    View Receipt
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================= TAB 3: RATING & REVIEW ======================= */}
      {activeTab === "review" && (
        <div className="max-w-3xl mx-auto px-4 mt-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm">
            {!reviewSubmitted ? (
              <>
                <div className="text-center max-w-md mx-auto mb-6">
                  <h3 className="text-xl font-black text-neutral-900">How was your experience with Rajesh?</h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Your genuine rating helps us maintain top service quality and rewards outstanding professionals.
                  </p>
                </div>

                {/* 1 to 5 Star Rating Animation */}
                <div className="flex flex-col items-center justify-center my-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <motion.button
                        key={star}
                        whileHover={{ scale: 1.25 }}
                        whileTap={{ scale: 0.9 }}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="p-1 focus:outline-none"
                      >
                        <FiStar
                          size={36}
                          className={`transition-colors duration-200 ${
                            star <= (hoverRating || rating)
                              ? "text-amber-400 fill-amber-400 drop-shadow-md"
                              : "text-neutral-300"
                          }`}
                        />
                      </motion.button>
                    ))}
                  </div>

                  <motion.p
                    key={hoverRating || rating}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm font-black text-[#96730B] bg-[#FBF3DE] px-4 py-1 rounded-full mt-3 border border-[#E3C56A]/30"
                  >
                    {getRatingLabel(hoverRating || rating)}
                  </motion.p>
                </div>

                {/* Suggested Review Tags */}
                <div className="mt-6">
                  <label className="text-xs font-bold text-neutral-700 block mb-2">
                    What stood out the most? (Click to add tags)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`text-xs px-3 py-1.5 rounded-full font-bold border transition-all ${
                          selectedTags.includes(tag)
                            ? "bg-neutral-900 text-white border-neutral-900 shadow-sm"
                            : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Textarea */}
                <div className="mt-5">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-neutral-700">Detailed Feedback (Optional)</label>
                    <span className="text-[10px] text-neutral-400">{reviewText.length}/300 chars</span>
                  </div>
                  <textarea
                    rows={4}
                    maxLength={300}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Describe your service experience, technician's professionalism, or how cooling improved..."
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5 text-sm focus:outline-none focus:border-[#E3C56A] transition-colors"
                  />
                </div>

                {/* Submit Review CTA */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmitReview}
                  className="w-full mt-5 bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white py-4 rounded-2xl font-black text-sm shadow-md flex items-center justify-center gap-2"
                >
                  <FiThumbsUp size={16} />
                  <span>Submit Review</span>
                </motion.button>
              </>
            ) : (
              /* Review Success Card */
              <div className="text-center py-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4"
                >
                  <FiCheck size={32} strokeWidth={3} />
                </motion.div>
                <h3 className="text-xl font-black text-neutral-900">Thank You for Your Feedback! 🎉</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-1">
                  Your 5-star review has been credited to Rajesh Kumar. A ₹50 reward coupon has been added to your Service
                  Hub wallet for your next booking!
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={() => router.push("/")}
                    className="bg-neutral-900 text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-black"
                  >
                    Back to Home
                  </button>
                  <button
                    onClick={() => setActiveTab("bill")}
                    className="bg-neutral-100 text-neutral-800 px-6 py-3 rounded-2xl text-xs font-bold hover:bg-neutral-200"
                  >
                    View Final Bill
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================= TAB 4: REPORT PROBLEM ======================= */}
      {activeTab === "problem" && (
        <div className="max-w-3xl mx-auto px-4 mt-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm">
            {!problemSubmitted ? (
              <>
                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100 mb-5">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <FiAlertTriangle size={20} />
                  </div>
                  <div>
                    <h3 className="font-black text-neutral-900 text-base">Report an Issue or Dispute</h3>
                    <p className="text-xs text-neutral-400">
                      Our customer protection team investigates and guarantees 100% resolution
                    </p>
                  </div>
                </div>

                {/* Issue Category */}
                <div className="mb-4">
                  <label className="text-xs font-bold text-neutral-700 block mb-2">Select Issue Category</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ISSUE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedIssueCategory(cat)}
                        className={`text-left p-3 rounded-xl border text-xs font-bold transition-all ${
                          selectedIssueCategory === cat
                            ? "bg-rose-50 text-rose-900 border-rose-300 ring-2 ring-rose-200"
                            : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Problem Description */}
                <div className="mb-4">
                  <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                    Explain what went wrong
                  </label>
                  <textarea
                    rows={4}
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder="Provide details regarding the issue (e.g., cooling stopped after 1 hour, technician demanded extra cash without invoice, water leaking on floor)..."
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5 text-sm focus:outline-none focus:border-rose-400 transition-colors"
                  />
                </div>

                {/* Upload Evidence */}
                <div className="mb-6">
                  <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                    Attach Evidence / Photos (Optional)
                  </label>
                  <div className="border-2 border-dashed border-neutral-300 rounded-2xl p-4 text-center hover:bg-neutral-50 transition-colors cursor-pointer">
                    <FiUploadCloud size={24} className="text-neutral-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-neutral-700">Click to upload photos or videos</p>
                    <p className="text-[10px] text-neutral-400">PNG, JPG, MP4 up to 25MB</p>
                  </div>
                </div>

                {/* Submit Complaint Button */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmitProblem}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white py-4 rounded-2xl font-black text-sm shadow-md flex items-center justify-center gap-2"
                >
                  <FiAlertTriangle size={16} />
                  <span>Submit Complaint Ticket</span>
                </motion.button>
              </>
            ) : (
              /* Complaint Submission Success State */
              <div className="text-center py-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4"
                >
                  <FiShield size={32} />
                </motion.div>
                <span className="text-xs uppercase font-extrabold text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                  Ticket #{complaintTicketId}
                </span>
                <h3 className="text-xl font-black text-neutral-900 mt-3">Complaint Registered</h3>
                <p className="text-xs text-neutral-600 max-w-md mx-auto mt-2 leading-relaxed">
                  We take service quality very seriously. Our dedicated Escalation Resolution Manager has been
                  assigned to your case and will call you within <strong>30 minutes</strong>.
                </p>

                <div className="my-6 bg-neutral-50 p-4 rounded-2xl border border-neutral-200 text-left max-w-sm mx-auto text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Category:</span>
                    <span className="font-bold text-neutral-900">{selectedIssueCategory}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Service Guarantee:</span>
                    <span className="font-bold text-emerald-600">Free Revisit or 100% Refund</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Emergency Support:</span>
                    <span className="font-bold text-neutral-900">1800-419-HELP</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("bill")}
                  className="bg-neutral-900 text-white px-6 py-3 rounded-2xl text-xs font-bold hover:bg-black"
                >
                  Back to Invoice
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================= PAYMENT SUCCESS & RECEIPT MODAL ======================= */}
      <AnimatePresence>
        {showReceiptModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowReceiptModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:text-neutral-900"
              >
                <FiX size={16} />
              </button>

              {/* Receipt Header */}
              <div className="text-center pb-4 border-b border-dashed border-neutral-200">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <FiCheckCircle size={24} />
                </div>
                <h3 className="text-lg font-black text-neutral-900">Official Payment Receipt</h3>
                <p className="text-xs text-neutral-400 mt-0.5">Service Hub Technologies Pvt Ltd</p>
              </div>

              {/* Transaction Key Info */}
              <div className="py-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Transaction ID</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-neutral-900">TXN-984210984SH</span>
                    <button onClick={handleCopyTxn} className="text-[#B8860B] hover:text-[#96730B]">
                      {copiedTxn ? <FiCheck size={12} /> : <FiCopy size={12} />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Booking ID</span>
                  <span className="font-bold text-neutral-900">{bookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Provider</span>
                  <span className="font-bold text-neutral-900">{provider.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Date & Time</span>
                  <span className="font-bold text-neutral-900">October 8, 2026 • 12:05 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment Mode</span>
                  <span className="font-bold text-neutral-900">{selectedPaymentMethod.toUpperCase()} (Online)</span>
                </div>
                <div className="border-t border-neutral-100 pt-3 flex justify-between text-sm font-black">
                  <span>Amount Paid</span>
                  <span className="text-[#96730B]">₹{grandTotal}</span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex gap-2.5 mt-4 pt-4 border-t border-neutral-100">
                <button
                  onClick={() => alert("PDF Invoice downloaded to device!")}
                  className="flex-1 bg-neutral-900 text-white py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors"
                >
                  <FiDownload size={14} />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => setShowReceiptModal(false)}
                  className="bg-neutral-100 text-neutral-700 py-3 px-4 rounded-2xl text-xs font-bold hover:bg-neutral-200"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ServiceCompletion() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-100 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-neutral-900" />
        </div>
      }
    >
      <ServiceCompletionContent />
    </Suspense>
  );
}
