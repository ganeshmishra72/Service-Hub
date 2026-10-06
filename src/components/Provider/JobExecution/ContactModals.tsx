// components/Provider/JobExecution/ContactModals.tsx
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FiPhone,
  FiPhoneCall,
  FiPhoneOff,
  FiMessageSquare,
  FiSend,
  FiX,
  FiUser,
  FiCopy,
  FiCheck,
  FiClock,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CustomerContact, ChatMessage } from "@/types/jobExecution";
import toast from "react-hot-toast";

interface CallModalProps {
  open: boolean;
  customer: CustomerContact;
  onClose: () => void;
}

export function CallCustomerModal({ open, customer, onClose }: CallModalProps) {
  const [copied, setCopied] = useState(false);
  const [callingState, setCallingState] = useState<"idle" | "ringing" | "connected">("idle");

  if (!open) return null;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(customer.phone);
      setCopied(true);
      toast.success("Phone number copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy number");
    }
  };

  const handleSimulateCall = () => {
    setCallingState("ringing");
    setTimeout(() => {
      setCallingState("connected");
      toast.success("Connected to customer");
    }, 2000);
  };

  const handleEndCall = () => {
    setCallingState("idle");
    toast("Call ended", { icon: "📞" });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-neutral-900"
      >
        <div className="flex items-center justify-between">
          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
            Voice Call
          </Badge>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Customer Face & Info */}
        <div className="mt-4 flex flex-col items-center text-center">
          <div className="relative">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-xl shadow-indigo-500/30">
              {customer.name.slice(0, 2).toUpperCase()}
            </span>
            {callingState !== "idle" && (
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-30" />
            )}
          </div>

          <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-neutral-50">
            {customer.name}
          </h3>
          <p className="text-sm font-semibold text-slate-500 dark:text-neutral-400">
            {customer.phone}
          </p>

          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPhone}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-neutral-300"
            >
              {copied ? (
                <>
                  <FiCheck className="h-3 w-3 text-emerald-500" /> Copied
                </>
              ) : (
                <>
                  <FiCopy className="h-3 w-3" /> Copy Number
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Call Simulator / Dial State */}
        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-center dark:bg-white/[0.03]">
          {callingState === "idle" && (
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Dial directly via your phone app or use in-app simulated calling:
            </p>
          )}
          {callingState === "ringing" && (
            <p className="animate-pulse text-sm font-bold text-indigo-600 dark:text-indigo-400">
              Ringing customer handset...
            </p>
          )}
          {callingState === "connected" && (
            <div className="flex items-center justify-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
              Call Connected (00:14)
            </div>
          )}
        </div>

        {/* Call Actions */}
        <div className="mt-6 flex flex-col gap-3">
          {callingState === "idle" ? (
            <>
              {/* Device Dialer link */}
              <a
                href={`tel:${customer.phone}`}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-base font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700"
              >
                <FiPhone className="h-5 w-5" />
                Dial {customer.phone}
              </a>

              <Button
                type="button"
                variant="outline"
                onClick={handleSimulateCall}
                className="h-11 rounded-xl text-xs font-semibold"
              >
                <FiPhoneCall className="mr-1.5 h-4 w-4 text-indigo-500" />
                Simulate In-App Call
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={handleEndCall}
              className="h-13 w-full gap-2 rounded-2xl bg-rose-600 text-base font-bold text-white shadow-lg shadow-rose-600/30 hover:bg-rose-700"
            >
              <FiPhoneOff className="h-5 w-5" />
              End Call
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

interface ChatModalProps {
  open: boolean;
  customer: CustomerContact;
  onClose: () => void;
}

export function ChatCustomerModal({ open, customer, onClose }: ChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "customer",
      text: "Hi! Are you on your way?",
      time: "03:05 PM",
    },
    {
      id: "msg-2",
      sender: "provider",
      text: "Yes, I am navigating to your address now. Should arrive shortly.",
      time: "03:07 PM",
    },
  ]);
  const [inputText, setInputText] = useState("");

  if (!open) return null;

  const quickChips = [
    "I have arrived outside your door",
    "Please open the building security gate",
    "Looking for parking spot nearby",
    "Please confirm door number",
  ];

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "provider",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");

    // Simulate friendly customer reply after 1.2s
    setTimeout(() => {
      const replyReplies = [
        "Thanks! I am opening the main door right now.",
        "Sure, please come up to Flat 12, second floor.",
        "Got it, buzz bell #4 at the gate.",
      ];
      const randomReply =
        replyReplies[Math.floor(Math.random() * replyReplies.length)];

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: "customer",
          text: randomReply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="flex h-[560px] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-neutral-900"
      >
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
              {customer.name.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-neutral-50">
                {customer.name}
              </h3>
              <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Online • Customer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Message Log */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((msg) => {
            const isMe = msg.sender === "provider";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    isMe
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                      : "bg-slate-100 text-slate-800 dark:bg-neutral-800 dark:text-neutral-100"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[10px] text-slate-400 dark:text-neutral-500">
                  {msg.time}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-2 dark:border-white/5 dark:bg-white/[0.02]">
          <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-300"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Message Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 border-t border-slate-100 p-4 dark:border-white/10"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message to the customer..."
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
          />
          <Button
            type="submit"
            disabled={!inputText.trim()}
            className="h-11 w-11 rounded-xl bg-indigo-600 p-0 text-white shadow-md hover:bg-indigo-700"
          >
            <FiSend className="h-4 w-4" />
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
