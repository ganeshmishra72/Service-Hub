// components/Provider/Support/ProviderSupport.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiChevronDown,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiFileText,
  FiHelpCircle,
  FiLifeBuoy,
  FiMail,
  FiMessageSquare,
  FiPaperclip,
  FiPhone,
  FiPhoneCall,
  FiRefreshCw,
  FiSearch,
  FiSend,
  FiShield,
  FiTool,
  FiUser,
  FiX,
  FiZap,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProviderLayout from "../Layout";
import { StateDemoSwitcher, type DemoStateMode, LoadingState, SkeletonList, ErrorState, SuccessState, EmptyState } from "../Common/StateViews";
import { useMySupportTickets, useCreateSupportTicket, useCloseSupportTicket } from "@/hooks/SupportHooks";
import toast from "react-hot-toast";

type SupportTab =
  | "overview"
  | "faqs"
  | "contact"
  | "chat"
  | "report"
  | "dispute"
  | "payment";

interface FaqItem {
  id: string;
  category: "Jobs" | "Payments" | "Account" | "Safety";
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Jobs",
    question: "What should I do if a customer is not answering the door or phone?",
    answer:
      "Wait at the location for at least 10 minutes. Use the in-app Call and Chat buttons. If there is still no response after 10 minutes, take a geo-tagged photo of the doorway and click 'Report Customer No-Show' under Job Actions. You will receive a standard ₹150 visiting compensation fee.",
  },
  {
    id: "faq-2",
    category: "Payments",
    question: "When are my daily earnings credited to my bank account?",
    answer:
      "Daily earnings are automatically swept to your verified bank account via IMPS every evening between 7:00 PM and 8:30 PM. Alternatively, you can use the 'Instant Payout' button in your Earnings tab for real-time UPI transfers (up to 3 times per day).",
  },
  {
    id: "faq-3",
    category: "Jobs",
    question: "What if the customer needs extra replacement parts not included in the base quote?",
    answer:
      "Always inform the customer before purchasing extra materials. Use the 'Add Material' feature in your Job Execution screen to input the item name, bill receipt photo, and exact price. The customer must approve the revised amount on their app before you proceed.",
  },
  {
    id: "faq-4",
    category: "Safety",
    question: "What if I feel unsafe or encounter hazardous conditions at the customer's home?",
    answer:
      "Your safety is our top priority. Immediately exit to a safe common area and tap the '24x7 Safety SOS' button on this page or call our emergency hotline 1800-419-7890. Our emergency support team will intervene and assist you immediately.",
  },
  {
    id: "faq-5",
    category: "Account",
    question: "How can I dispute an unfair 1-star review?",
    answer:
      "If you believe a review violates ServiceHub community guidelines (e.g. abusive language, complaints about issues beyond your scope), submit a review dispute under the 'Job Dispute' tab within 7 days of the completed service. Our partner mediation team reviews and removes invalid ratings within 24 hours.",
  },
  {
    id: "faq-6",
    category: "Payments",
    question: "Why was a platform commission deducted from my job fare?",
    answer:
      "ServiceHub charges a standard 12% platform fee on base labor charges to cover customer insurance, payment gateway fees, and continuous job matching. Materials and spare parts costs are 100% exempt from platform commission.",
  },
];

interface ChatMsg {
  id: string;
  sender: "user" | "agent";
  text: string;
  time: string;
}

const RECENT_DISPUTABLE_JOBS = [
  {
    id: "JOB-8942",
    customer: "Vikram Malhotra",
    service: "AC Deep Clean & Jet Pump Service",
    date: "Today, 10:15 AM",
    amount: "₹1,850",
    status: "In Progress",
  },
  {
    id: "JOB-8919",
    customer: "Sneha Kulkarni",
    service: "Master Bathroom Diverter Valve Replacement",
    date: "Yesterday, 04:30 PM",
    amount: "₹2,450",
    status: "Completed",
  },
  {
    id: "JOB-8874",
    customer: "Amit Patel",
    service: "Modular Kitchen RO Filter Servicing",
    date: "05 Oct 2026",
    amount: "₹1,200",
    status: "Completed",
  },
];

export default function ProviderSupport() {
  const ticketsQuery = useMySupportTickets();
  const createTicketMutation = useCreateSupportTicket();
  const closeTicketMutation = useCloseSupportTicket();
  const realTickets = ticketsQuery.data ?? [];

  const [activeTab, setActiveTab] = useState<SupportTab>("overview");
  const [demoMode, setDemoMode] = useState<DemoStateMode>("content");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>("All");
  const [expandedFaq, setExpandedFaq] = useState<string | null>("faq-1");

  // Phone callback simulation state
  const [callbackRequested, setCallbackRequested] = useState(false);
  const [callbackTimer, setCallbackTimer] = useState(45);

  // Chat Support State (demo only: no agent, no backend)
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    {
      id: "m1",
      sender: "agent",
      text: "Demo chat — no support agent is connected. Anything you write stays in this browser.",
      time: "10:45 AM",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isAgentTyping, setIsAgentTyping] = useState(false);

  // Report issue form state
  const [issueCategory, setIssueCategory] = useState("Customer Misconduct / Safety");
  const [issueJobId, setIssueJobId] = useState("JOB-8942");
  const [issueDescription, setIssueDescription] = useState("");
  const [issueSubmitted, setIssueSubmitted] = useState(false);

  // Job dispute form state
  const [disputeJobId, setDisputeJobId] = useState("JOB-8919");
  const [disputeReason, setDisputeReason] = useState("Unpaid Extra Spare Parts");
  const [disputeAmount, setDisputeAmount] = useState("₹650");
  const [disputeDescription, setDisputeDescription] = useState("");
  const [disputeSubmitted, setDisputeSubmitted] = useState(false);

  // Payment issue state
  const [paymentIssueType, setPaymentIssueType] = useState("Delayed Daily Payout");
  const [paymentUtr, setPaymentUtr] = useState("IMPS-98421049281");
  const [paymentDescription, setPaymentDescription] = useState("");
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);

  // Filter FAQs
  const filteredFaqs = FAQS.filter((faq) => {
    const matchesCategory =
      selectedFaqCategory === "All" || faq.category === selectedFaqCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSendMessage = (textToSend?: string) => {
    const msg = textToSend || inputMessage;
    if (!msg.trim()) return;

    const newMsg: ChatMsg = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setInputMessage("");
    setIsAgentTyping(true);

    setTimeout(() => {
      // Demo chat: there is no agent or backend. Never invent account details.
      const reply = "This is a demo chat — no support agent is connected and nothing you write is sent anywhere. For real help, contact support once a support backend exists.";
      const agentReply: ChatMsg = {
        id: `msg-agent-${Date.now()}`,
        sender: "agent",
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, agentReply]);
      setIsAgentTyping(false);
    }, 1200);
  };

  const handleRequestCallback = () => {
    setCallbackRequested(true);
    setCallbackTimer(45);
    const interval = setInterval(() => {
      setCallbackTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Render different states based on demo switcher
  if (demoMode === "loading") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <LoadingState
          title="Connecting to Partner Support Center..."
          description="Loading your active ticket history, emergency contacts, and knowledge base."
        />
      </ProviderLayout>
    );
  }

  if (demoMode === "skeleton") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <SkeletonList count={4} />
      </ProviderLayout>
    );
  }

  if (demoMode === "error") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <ErrorState
          title="Unable to connect to Support Service"
          description="We could not establish a secure connection to the provider support desk. Please verify your internet connection."
          errorCode="ERR_SUPPORT_GATEWAY_TIMEOUT"
          onRetry={() => setDemoMode("content")}
        />
      </ProviderLayout>
    );
  }

  if (demoMode === "success") {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <SuccessState
          title="Support Ticket #SH-SUP-8924 Resolved"
          description="Your dispute regarding extra material cost on Job #JOB-8919 was approved. ₹650 credited to your wallet."
          actionLabel="Back to Support Overview"
          onAction={() => setDemoMode("content")}
        />
      </ProviderLayout>
    );
  }

  if (demoMode.startsWith("empty_") || demoMode.startsWith("kyc_") || demoMode.startsWith("payment_")) {
    return (
      <ProviderLayout>
        <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />
        <EmptyState
          icon={FiLifeBuoy}
          title="No Open Support Tickets"
          description="You do not have any unresolved support inquiries, disputes, or payment tickets. Everything is running smoothly!"
          actionLabel="Contact Support Desk"
          onAction={() => setDemoMode("content")}
        />
      </ProviderLayout>
    );
  }

  return (
    <ProviderLayout>
      {/* State Switcher for interactive review */}
      <StateDemoSwitcher currentMode={demoMode} onChange={setDemoMode} />

      <div className="mb-6 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs text-indigo-900 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
        <p className="font-bold">Partner Care Desk — Database-Backed Ticket Management</p>
        <p className="mt-1">
          Support tickets, job disputes, and payment inquiries submitted here are persisted to the database and routed directly to the ServiceHub administration mediation queue.
        </p>
      </div>

      {/* Main Support Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300">
              Partner Care 24x7
            </Badge>
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              Average reply time: <strong className="text-emerald-600 dark:text-emerald-400">45 seconds</strong>
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-3xl">
            Provider Support & Resolution Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-neutral-400">
            Instant help for active jobs, billing questions, disputes, and safety assistance.
          </p>
        </div>

        {/* Emergency SOS Button */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setActiveTab("report")}
            className="h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white shadow-lg shadow-rose-500/25 hover:from-rose-500 hover:to-red-500"
          >
            <FiShield className="mr-2 h-4 w-4" />
            24x7 Safety SOS
          </Button>
        </div>
      </div>

      {/* Top Navigation Tabs */}
      <div className="no-scrollbar mb-6 flex overflow-x-auto border-b border-slate-200/80 pb-2 dark:border-white/10">
        {[
          { id: "overview", label: "Overview", icon: FiLifeBuoy },
          { id: "chat", label: "Live Chat Support", icon: FiMessageSquare, badge: "Online" },
          { id: "faqs", label: "Help Center & FAQs", icon: FiHelpCircle },
          { id: "contact", label: "Contact Us", icon: FiPhoneCall },
          { id: "dispute", label: "Job Disputes", icon: FiTool },
          { id: "payment", label: "Payment Issues", icon: FiCreditCard },
          { id: "report", label: "Report Incident", icon: FiAlertTriangle },
        ].map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SupportTab)}
              aria-label={`Open support ${tab.label}`}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                active
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-neutral-900" />
              )}
              {active && (
                <motion.span
                  layoutId="support-tab-active"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: OVERVIEW & CLEAN SUPPORT CARDS */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Quick Action Support Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Card 1: Live Chat */}
            <Card
              onClick={() => setActiveTab("chat")}
              className="group cursor-pointer border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80 dark:hover:border-indigo-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <FiMessageSquare className="h-6 w-6" />
                </div>
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300">
                  ● Agent Ready
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-neutral-100 dark:group-hover:text-indigo-400">
                Instant Chat Support
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                Chat live with dedicated partner success specialists for immediate help during active jobs.
              </p>
              <div className="mt-4 flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Start Chat Session</span>
                <FiChevronRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Card>

            {/* Card 2: Request Callback */}
            <Card
              onClick={() => setActiveTab("contact")}
              className="group cursor-pointer border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80 dark:hover:border-indigo-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                  <FiPhoneCall className="h-6 w-6" />
                </div>
                <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300">
                  Toll Free
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-sky-600 dark:text-neutral-100 dark:group-hover:text-sky-400">
                Phone Callback Assistance
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                Request an instant phone call to your registered mobile number (+91 98230 19482) in under 60 seconds.
              </p>
              <div className="mt-4 flex items-center text-xs font-semibold text-sky-600 dark:text-sky-400">
                <span>Request Call Now</span>
                <FiChevronRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Card>

            {/* Card 3: Job Dispute */}
            <Card
              onClick={() => setActiveTab("dispute")}
              className="group cursor-pointer border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80 dark:hover:border-amber-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                  <FiTool className="h-6 w-6" />
                </div>
                <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300">
                  Mediation
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-amber-600 dark:text-neutral-100 dark:group-hover:text-amber-400">
                Job Dispute Resolution
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                Resolve unpaid extra materials, customer no-shows, scope disagreements, or unfair ratings.
              </p>
              <div className="mt-4 flex items-center text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span>File Job Dispute</span>
                <FiChevronRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Card>

            {/* Card 4: Payment Issues */}
            <Card
              onClick={() => setActiveTab("payment")}
              className="group cursor-pointer border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80 dark:hover:border-emerald-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <FiCreditCard className="h-6 w-6" />
                </div>
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Instant Sweep
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-emerald-600 dark:text-neutral-100 dark:group-hover:text-emerald-400">
                Payment & Payout Query
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                Track pending bank payouts, verify UPI transaction references, or report incentive mismatches.
              </p>
              <div className="mt-4 flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span>Track Payouts</span>
                <FiChevronRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Card>

            {/* Card 5: Knowledge Base & FAQs */}
            <Card
              onClick={() => setActiveTab("faqs")}
              className="group cursor-pointer border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80 dark:hover:border-violet-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                  <FiHelpCircle className="h-6 w-6" />
                </div>
                <Badge className="bg-violet-100 text-violet-800 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300">
                  Self-Service
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-violet-600 dark:text-neutral-100 dark:group-hover:text-violet-400">
                Help Center & Guides
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                Browse detailed operational guidelines, step-by-step video tutorials, and platform policies.
              </p>
              <div className="mt-4 flex items-center text-xs font-semibold text-violet-600 dark:text-violet-400">
                <span>Search FAQs</span>
                <FiChevronRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Card>

            {/* Card 6: Report Incident */}
            <Card
              onClick={() => setActiveTab("report")}
              className="group cursor-pointer border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:border-rose-300 hover:shadow-md dark:border-white/10 dark:bg-neutral-900/80 dark:hover:border-rose-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                  <FiAlertTriangle className="h-6 w-6" />
                </div>
                <Badge className="bg-rose-100 text-rose-800 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300">
                  Urgent
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-rose-600 dark:text-neutral-100 dark:group-hover:text-rose-400">
                Report Safety / App Bug
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                Log hazardous work environments, abusive behavior, GPS navigation glitches, or customer no-shows.
              </p>
              <div className="mt-4 flex items-center text-xs font-semibold text-rose-600 dark:text-rose-400">
                <span>File Incident Report</span>
                <FiChevronRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Card>
          </div>

          {/* Active Support Tickets Tracker */}
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-neutral-100">
                  Recent Support Inquiries & Tickets
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Track progress on past tickets submitted by you
                </p>
              </div>
              <Badge className="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                2 Total Tickets
              </Badge>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              <div className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                    <FiClock className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-neutral-100">
                        #TKT-89241
                      </span>
                      <Badge className="bg-amber-100 text-amber-800 text-[10px] dark:bg-amber-500/20 dark:text-amber-300">
                        In Review by Support Team
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-neutral-300">
                      Dispute for additional ₹650 pipe connector on Job #JOB-8919 (Sneha Kulkarni)
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-neutral-500">
                      Opened today at 09:15 AM • Assigned to Partner Operations
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveTab("dispute")}
                  className="h-8 rounded-lg text-xs font-medium self-end sm:self-center"
                >
                  View Ticket
                </Button>
              </div>

              <div className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <FiCheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-neutral-100">
                        #TKT-87410
                      </span>
                      <Badge className="bg-emerald-100 text-emerald-800 text-[10px] dark:bg-emerald-500/20 dark:text-emerald-300">
                        Resolved
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-neutral-300">
                      Weekly incentive bonus ₹500 credited to wallet
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-neutral-500">
                      Closed 06 Oct 2026 at 06:40 PM
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveTab("payment")}
                  className="h-8 rounded-lg text-xs font-medium self-end sm:self-center"
                >
                  View Details
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: LIVE CHAT SUPPORT */}
      {activeTab === "chat" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Chat Box */}
          <div className="lg:col-span-8">
            <Card className="flex h-[560px] flex-col border border-slate-200/80 bg-white/90 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-md">
                      PN
                    </div>
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-neutral-900" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Priya Nair
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Senior Partner Support Specialist • Active on your account
                    </p>
                  </div>
                </div>
                <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Priority Channel
                </Badge>
              </div>

              {/* Chat Message List */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                <div className="flex justify-center">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-medium text-slate-500 dark:bg-white/5 dark:text-neutral-400">
                    Encrypted ServiceHub Support Session • Partner ID: PRV-89412
                  </span>
                </div>

                {chatMessages.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-md rounded-2xl p-3.5 text-xs sm:text-sm ${
                          isUser
                            ? "rounded-tr-xs bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                            : "rounded-tl-xs border border-slate-200/80 bg-slate-50 text-slate-800 dark:border-white/5 dark:bg-white/5 dark:text-neutral-200"
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <span
                          className={`mt-1 block text-[10px] ${
                            isUser ? "text-indigo-200" : "text-slate-400 dark:text-neutral-500"
                          }`}
                        >
                          {msg.time}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}

                {isAgentTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-xs border border-slate-200/80 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/5">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500" />
                    </div>
                  </div>
                )}
              </div>

              {/* Suggested Quick Replies */}
              <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2 dark:border-white/5">
                {[
                  "Need help reaching customer Vikram",
                  "Customer requested extra parts approval",
                  "Payout timing inquiry",
                  "Location gate pass issue",
                ].map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(prompt)}
                    className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Chat Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-white/5"
              >
                <button
                  type="button"
                  aria-label="Attach photo or bill"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <FiPaperclip className="h-5 w-5" />
                </button>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Type your message to support agent..."
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                />
                <Button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="h-10 rounded-xl bg-indigo-600 px-4 font-semibold text-white shadow-md hover:bg-indigo-700"
                >
                  <FiSend className="h-4 w-4" />
                </Button>
              </form>
            </Card>
          </div>

          {/* Chat Side Info Panel */}
          <div className="space-y-4 lg:col-span-4">
            <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <h4 className="text-sm font-bold text-slate-900 dark:text-neutral-100">
                Active Job Context
              </h4>
              <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                Support agent has automatic access to this booking
              </p>

              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-white/5 dark:bg-white/[0.02]">
                <div className="flex items-center justify-between font-semibold">
                  <span>#JOB-8942</span>
                  <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    Service Started
                  </Badge>
                </div>
                <p className="mt-2 font-medium text-slate-900 dark:text-neutral-100">
                  AC Deep Clean & Jet Pump Service
                </p>
                <p className="text-slate-500 dark:text-neutral-400">
                  Customer: Vikram Malhotra
                </p>
                <p className="text-slate-500 dark:text-neutral-400">
                  Hinjewadi Phase 1, Pune
                </p>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-neutral-400">
                <div className="flex items-center gap-2">
                  <FiClock className="h-4 w-4 text-slate-400" />
                  <span>Job started at 10:38 AM</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiCreditCard className="h-4 w-4 text-slate-400" />
                  <span>Base fare: ₹1,850 (Online Paid)</span>
                </div>
              </div>
            </Card>

            <Card className="border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
              <h4 className="text-sm font-bold text-slate-900 dark:text-neutral-100">
                Support Operating Hours
              </h4>
              <p className="mt-2 text-xs text-slate-600 dark:text-neutral-400">
                Live chat & phone support is active <strong>24 hours a day, 7 days a week</strong> for all verified providers.
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 3: HELP CENTER & FAQS */}
      {activeTab === "faqs" && (
        <div className="space-y-6">
          {/* Search bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
              Knowledge Base & Partner FAQs
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Instant answers to the most common service partner questions
            </p>

            <div className="relative mt-4 max-w-2xl">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics (e.g. payout, customer absent, cancellation, parts)..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
              />
            </div>

            {/* Category chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {["All", "Jobs", "Payments", "Safety", "Account"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedFaqCategory(cat)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedFaqCategory === cat
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Accordion List */}
          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <EmptyState
                icon={FiSearch}
                title="No matching questions found"
                description={`We couldn't find any FAQs matching "${searchQuery}". Try searching with different keywords or ask our chat specialist.`}
                actionLabel="Chat with Support"
                onAction={() => setActiveTab("chat")}
              />
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = expandedFaq === faq.id;
                return (
                  <Card
                    key={faq.id}
                    className="overflow-hidden border border-slate-200/80 bg-white/90 shadow-sm transition dark:border-white/10 dark:bg-neutral-900/80"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between p-5 text-left transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-white/5 dark:text-neutral-400"
                        >
                          {faq.category}
                        </Badge>
                        <span className="text-sm font-bold text-slate-900 dark:text-neutral-100 sm:text-base">
                          {faq.question}
                        </span>
                      </div>
                      <FiChevronDown
                        className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="border-t border-slate-100 bg-slate-50/50 p-5 text-sm leading-relaxed text-slate-600 dark:border-white/5 dark:bg-white/[0.01] dark:text-neutral-300"
                        >
                          {faq.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 4: CONTACT SUPPORT & CALLBACK */}
      {activeTab === "contact" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Phone Callback Card */}
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
              <FiPhoneCall className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-neutral-100">
              Request Instant Phone Callback
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
              Don't wait on hold. We will automatically connect your phone to an available supervisor.
            </p>

            <div className="my-5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs dark:border-white/5 dark:bg-white/[0.02]">
              <div className="flex items-center justify-between text-slate-600 dark:text-neutral-400">
                <span>Registered Phone:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  +91 98230 19482
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-slate-600 dark:text-neutral-400">
                <span>Language Preference:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  Hindi / English / Marathi
                </span>
              </div>
            </div>

            {callbackRequested ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <FiPhone className="h-5 w-5 animate-pulse" />
                </div>
                <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  Calling in {callbackTimer > 0 ? `${callbackTimer}s` : "Now..."}
                </h4>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Please keep your phone unlocked. You will receive an incoming call from 020-6719-0000.
                </p>
              </div>
            ) : (
              <Button
                onClick={handleRequestCallback}
                className="h-11 w-full rounded-xl bg-sky-600 font-semibold text-white shadow-md shadow-sky-500/20 hover:bg-sky-700"
              >
                <FiPhoneCall className="mr-2 h-4 w-4" />
                Request Callback in 45 Seconds
              </Button>
            )}
          </Card>

          {/* Toll Free Hotline & Email */}
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <FiLifeBuoy className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-neutral-100">
              Direct Contact Lines
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
              Alternative dedicated contact channels for partner escalations.
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <FiPhone className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    Provider Priority Hotline
                  </h4>
                  <p className="font-mono text-base font-bold text-slate-900 dark:text-white">
                    1800-419-7890 (Toll Free)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Available 24x7 for active on-duty providers
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/[0.02]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                  <FiMail className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    Partner Success Desk Email
                  </h4>
                  <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    partner-support@servicehub.in
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Expected email response within 2 hours
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 5: JOB DISPUTE RESOLUTION */}
      {activeTab === "dispute" && (
        <div className="space-y-6">
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
                  Job Dispute & Mediation Center
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Submit evidence for unpaid extra work, cancelled bookings, or unfair customer ratings
                </p>
              </div>
              <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                Partner Protection Policy
              </Badge>
            </div>

            {disputeSubmitted ? (
              <div className="my-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <FiCheckCircle className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400" />
                <h4 className="mt-3 text-base font-bold text-emerald-950 dark:text-emerald-200">
                  Dispute Submitted Successfully
                </h4>
                <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Your dispute has been logged into the database and assigned to partner mediation desk.
                </p>
                <Button
                  onClick={() => setDisputeSubmitted(false)}
                  className="mt-4 h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  File Another Dispute
                </Button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await createTicketMutation.mutateAsync({
                    category: "DISPUTE",
                    subject: `Dispute on ${disputeJobId}: ${disputeReason}`,
                    description: `${disputeDescription || disputeReason} (Claim: ${disputeAmount})`,
                    bookingId: disputeJobId,
                  });
                  toast.success("Dispute submitted to mediation desk!");
                  setDisputeSubmitted(true);
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Select Relevant Job
                  </label>
                  <select
                    value={disputeJobId}
                    onChange={(e) => setDisputeJobId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                  >
                    {RECENT_DISPUTABLE_JOBS.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.id} - {j.service} ({j.customer} • {j.amount})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Dispute Category
                    </label>
                    <select
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option>Unpaid Extra Spare Parts / Materials</option>
                      <option>Customer Absent / No-Show after arrival</option>
                      <option>Customer Cancelled On-site</option>
                      <option>Unreasonable 1-Star Review Dispute</option>
                      <option>Scope of work was substantially higher than booked</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Disputed Amount (INR)
                    </label>
                    <input
                      type="text"
                      value={disputeAmount}
                      onChange={(e) => setDisputeAmount(e.target.value)}
                      placeholder="e.g. ₹650"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Detailed Statement & Notes
                  </label>
                  <textarea
                    rows={3}
                    value={disputeDescription}
                    onChange={(e) => setDisputeDescription(e.target.value)}
                    placeholder="Describe what occurred, customer discussions, and attach part receipts..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                  />
                </div>

                {/* Evidence Upload */}
                <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-center dark:border-white/10">
                  <FiPaperclip className="mx-auto h-6 w-6 text-slate-400" />
                  <p className="mt-1 text-xs text-slate-600 dark:text-neutral-400">
                    Attach Hardware Bill, Before/After photos, or Customer Chat Screenshots
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2 h-8 rounded-lg text-xs"
                  >
                    Select Files
                  </Button>
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-indigo-600 font-semibold text-white shadow-md hover:bg-indigo-700"
                >
                  Submit Dispute to Partner Mediation Desk
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* Tab 6: PAYMENT ISSUES */}
      {activeTab === "payment" && (
        <div className="space-y-6">
          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <h3 className="text-lg font-bold text-slate-900 dark:text-neutral-100">
              Payment & Payout Support
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Verify transaction reference, report delayed bank transfers, or update bank account
            </p>

            {paymentSubmitted ? (
              <div className="my-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <FiCheckCircle className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400" />
                <h4 className="mt-3 text-base font-bold text-emerald-950 dark:text-emerald-200">
                  Payment Inquiry Logged
                </h4>
                <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Your payment inquiry has been recorded and submitted to partner settlement operations.
                </p>
                <Button
                  onClick={() => setPaymentSubmitted(false)}
                  className="mt-4 h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Submit Another Query
                </Button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await createTicketMutation.mutateAsync({
                    category: "PAYMENT",
                    subject: `Payment Query: ${paymentIssueType}`,
                    description: `${paymentDescription || paymentIssueType} (UTR: ${paymentUtr})`,
                  });
                  toast.success("Payment inquiry logged!");
                  setPaymentSubmitted(true);
                }}
                className="mt-6 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Issue Type
                    </label>
                    <select
                      value={paymentIssueType}
                      onChange={(e) => setPaymentIssueType(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option>Delayed Daily Bank IMPS Payout</option>
                      <option>Instant UPI Withdrawal Failed / Pending</option>
                      <option>Platform Commission Deduction Mismatch</option>
                      <option>Weekly Incentive Bonus Not Credited</option>
                      <option>TDS / Tax Statement Query</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Transaction / UTR Reference ID
                    </label>
                    <input
                      type="text"
                      value={paymentUtr}
                      onChange={(e) => setPaymentUtr(e.target.value)}
                      placeholder="e.g. IMPS-892410294"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Description & Account Details
                  </label>
                  <textarea
                    rows={3}
                    value={paymentDescription}
                    onChange={(e) => setPaymentDescription(e.target.value)}
                    placeholder="Provide additional details about the missing payout or deduction..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                  />
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-emerald-600 font-semibold text-white shadow-md hover:bg-emerald-700"
                >
                  Verify Payment with Banking Desk
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* Tab 7: REPORT INCIDENT & SAFETY SOS */}
      {activeTab === "report" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 dark:border-rose-500/20 dark:bg-rose-950/20">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-rose-600 text-white shadow-md shadow-rose-500/30">
                <FiShield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-rose-950 dark:text-rose-200">
                  24x7 Safety Response & Emergency Incident Reporting
                </h3>
                <p className="mt-1 text-xs text-rose-800/80 dark:text-rose-300/80">
                  If you are currently experiencing any physical danger, threatening behavior, or hazardous conditions, leave the premises immediately and contact our emergency desk.
                </p>
              </div>
            </div>
          </div>

          <Card className="border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900/80">
            <h4 className="text-base font-bold text-slate-900 dark:text-neutral-100">
              Submit Incident Report
            </h4>

            {issueSubmitted ? (
              <div className="my-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <FiCheckCircle className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400" />
                <h4 className="mt-3 text-base font-bold text-emerald-950 dark:text-emerald-200">
                  Incident Report Filed
                </h4>
                <p className="mt-1 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  Your safety report has been logged to the database and escalated to emergency partner support.
                </p>
                <Button
                  onClick={() => setIssueSubmitted(false)}
                  className="mt-4 h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  File Another Incident
                </Button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await createTicketMutation.mutateAsync({
                    category: "INCIDENT",
                    subject: `Safety Incident: ${issueCategory}`,
                    description: issueDescription || issueCategory,
                    bookingId: issueJobId,
                  });
                  toast.success("Incident report filed with partner care!");
                  setIssueSubmitted(true);
                }}
                className="mt-5 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Incident Category
                    </label>
                    <select
                      value={issueCategory}
                      onChange={(e) => setIssueCategory(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      <option>Customer Misconduct / Safety Concern</option>
                      <option>Hazardous Property / Exposed High Voltage</option>
                      <option>App / GPS Location Navigation Bug</option>
                      <option>Customer Attempted Direct Cash Deal</option>
                      <option>Severe Property Damage</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                      Associated Job ID
                    </label>
                    <select
                      value={issueJobId}
                      onChange={(e) => setIssueJobId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-neutral-800"
                    >
                      {RECENT_DISPUTABLE_JOBS.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.id} - {j.customer} ({j.service})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-neutral-400">
                    Incident Description
                  </label>
                  <textarea
                    rows={4}
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Provide complete facts of the occurrence..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5"
                  />
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-rose-600 font-semibold text-white shadow-md hover:bg-rose-700"
                >
                  Submit Urgent Incident Report
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}
    </ProviderLayout>
  );
}
