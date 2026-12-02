'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiCpu,
  FiX,
  FiSend,
  FiCamera,
  FiTool,
  FiArrowRight,
  FiLock,
  FiAlertTriangle,
  FiPlus,
  FiClock,
  FiTrash2,
  FiCheckCircle,
  FiMessageSquare,
  FiLayers,
} from 'react-icons/fi';
import { useAuthStore } from '@/store/AuthStore';
import { useHasValidAuthSession } from '@/lib/auth-session';
import {
  useAICreditBalance,
  useAIHealth,
  useSendChatMessage,
  useAIConversations,
  useDeleteAIConversation,
} from '@/hooks/AIHooks';
import { normalizeAiError } from '@/config/AIConfig';
import { setPendingProblemImage } from '@/lib/problemImageStore';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  actionUrl?: string;
  actionLabel?: string;
  retryText?: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  { label: '💧 Water Pipe Leaking', query: 'I have a water pipe leaking under the sink.' },
  { label: '⚡ Power Tripping / Spark', query: 'The circuit breaker keeps tripping when I turn on appliances.' },
  { label: '❄️ AC Not Cooling', query: 'My AC is blowing warm air and making a vibrating noise.' },
  { label: '🪵 Furniture / Hinge Broken', query: 'Need a carpenter to fix a broken wooden door hinge.' },
  { label: 'ℹ️ What is Service HUB?', query: 'What is Service HUB and how does the booking process work?' },
  { label: '📍 How to track booking?', query: 'How do I track my active booking and technician arrival?' },
];

export function AIServiceAssistant() {
  const pathname = usePathname();
  const router = useRouter();
  const { accessToken, role } = useAuthStore();
  const hasValidSession = useHasValidAuthSession();

  // Hidden on Admin and Provider dashboards, and Auth pages
  const isDashboard =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/provider') ||
    pathname?.startsWith('/auth') ||
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/signup');

  const [isOpen, setIsOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'diagnose' | 'history'>('chat');
  const [conversationId, setConversationId] = useState<string | null>(null);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: '👋 Hi! I am your Service HUB AI Assistant. Ask me anything about home services, booking, emergency repairs, or upload a photo for instant Computer Vision diagnosis!',
      timestamp: 'Just now',
    },
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Real credit balance, AI health & mutations (strictly enabled ONLY when authenticated session is verified)
  const { data: creditBalance, refetch: refetchCredits } = useAICreditBalance();
  const healthQuery = useAIHealth(isOpen);
  const isAiOffline = isOpen && healthQuery.isError;
  const chatMutation = useSendChatMessage();
  const { data: conversationsList, refetch: refetchConversations } = useAIConversations();
  const deleteConvMutation = useDeleteAIConversation();

  // Clear assistant session state immediately upon logout or token expiry
  useEffect(() => {
    if (!hasValidSession) {
      setIsOpen(false);
      setConversationId(null);
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: '👋 Hi! I am your Service HUB AI Assistant. Ask me anything about home services, booking, emergency repairs, or upload a photo for instant Computer Vision diagnosis!',
          timestamp: 'Just now',
        },
      ]);
    }
  }, [hasValidSession]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, chatMutation.isPending, activeTab]);

  if (isDashboard) {
    return null;
  }

  // Handle Assistant Button Click (CRITICAL AUTH GATE)
  const handleToggleClick = () => {
    if (!hasValidSession || !accessToken) {
      setShowAuthModal(true);
      return;
    }
    setIsOpen(!isOpen);
    if (!isOpen) {
      healthQuery.refetch();
      refetchCredits();
      refetchConversations();
    }
  };

  // Start a fresh conversation
  const handleNewConversation = () => {
    setConversationId(null);
    setMessages([
      {
        id: 'new-chat',
        sender: 'ai',
        text: 'Started a new conversation! How can I assist you with your home services today?',
        timestamp: 'Just now',
      },
    ]);
    setActiveTab('chat');
  };

  // Load an existing conversation from history
  const handleSelectConversation = (conv: any) => {
    setConversationId(conv.id);
    setActiveTab('chat');
    // Fetch and populate messages
    import('@/service/AIService').then(({ getConversation }) => {
      getConversation(conv.id)
        .then((detail) => {
          if (detail && detail.messages) {
            setMessages(
              detail.messages.map((m) => ({
                id: m.id,
                sender: m.role === 'assistant' ? 'ai' : 'user',
                text: m.content,
                timestamp: 'Saved',
              }))
            );
          }
        })
        .catch((err) => console.warn('Could not load conversation:', err));
    });
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    if (!hasValidSession || !accessToken) {
      setShowAuthModal(true);
      return;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');

    chatMutation.mutate(
      {
        message: text,
        conversation_id: conversationId || undefined,
      },
      {
        onSuccess: (data) => {
          if (data.conversation_id && !conversationId) {
            setConversationId(data.conversation_id);
          }
          const aiMsg: Message = {
            id: (Date.now() + 1).toString(),
            sender: 'ai',
            text: data.reply,
            actionUrl: data.suggested_actions?.[0]?.url,
            actionLabel: data.suggested_actions?.[0]?.label,
            timestamp: 'Just now',
          };
          setMessages((prev) => [...prev, aiMsg]);
          refetchCredits();
        },
        onError: (err: unknown) => {
          const parsed = normalizeAiError(err);
          const errorMsg: Message = {
            id: (Date.now() + 1).toString(),
            sender: 'ai',
            text: `⚠️ ${parsed.message}`,
            retryText: parsed.isUnavailable || parsed.isTimeout ? text : undefined,
            timestamp: 'Error',
          };
          setMessages((prev) => [...prev, errorMsg]);
        },
      }
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!hasValidSession || !accessToken) {
      setShowAuthModal(true);
      return;
    }

    setPendingProblemImage(file);
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: `📷 Attached problem photo: ${file.name}`,
      timestamp: 'Just now',
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `Photo received (${file.name})! Ready to run computer vision diagnostic analysis (25 Credits).`,
          actionLabel: 'Proceed to AI Photo Diagnosis',
          actionUrl: '/request/ai-analysis?description=AI+Photo+Diagnostic+Inspection',
          timestamp: 'Just now',
        },
      ]);
    }, 400);
  };

  const isCreditsExhausted =
    creditBalance && creditBalance.remainingCredits <= 0;

  return (
    <>
      {/* Floating Action Button (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          onClick={handleToggleClick}
          className="relative flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-950 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all border border-[#E3C56A]/60 group"
          aria-label="Open AI Service Assistant"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="relative flex items-center justify-center">
            <FiCpu className="h-5 w-5 text-[#E3C56A]" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>
          <span className="text-xs font-bold tracking-wide uppercase text-neutral-100 hidden sm:inline-block">
            AI Assistant
          </span>
          {hasValidSession && creditBalance && (
            <span className="ml-1 text-[10px] font-semibold bg-[#E3C56A]/20 text-[#E3C56A] border border-[#E3C56A]/40 px-2 py-0.5 rounded-full hidden sm:inline-block">
              {creditBalance.remainingCredits} C
            </span>
          )}
        </motion.button>
      </div>

      {/* Hidden File Input for Image Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
      />

      {/* AUTHENTICATION REQUIRED MODAL (TASK 2) */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative text-center"
            >
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
              >
                <FiX size={20} />
              </button>

              <div className="w-16 h-16 rounded-2xl bg-[#FBF3DE] dark:bg-[#B8860B]/20 border border-[#E3C56A]/40 text-[#B8860B] dark:text-[#E3B341] flex items-center justify-center mx-auto mb-4">
                <FiLock size={28} />
              </div>

              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Authentication Required
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-2 leading-relaxed">
                Please log in to access the Service HUB AI Assistant. Registered customers receive{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">500 free AI credits</strong>{' '}
                for computer vision photo diagnostics, conversational help, and automated booking prefill.
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setShowAuthModal(false);
                    router.push(`/login?redirect=${encodeURIComponent(pathname || '/')}`);
                  }}
                  className="w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] hover:brightness-105 text-neutral-950 font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span>Sign In / Register</span>
                  <FiArrowRight size={14} />
                </button>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="w-full py-2.5 text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors"
                >
                  Continue Browsing as Guest
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CHAT WINDOW / ASSISTANT DRAWER */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[420px] h-[580px] max-h-[82vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col overflow-hidden"
          >
            {/* Header with Credit Balance */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-950 text-white flex items-center justify-between border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#E3C56A]/20 border border-[#E3C56A]/40 flex items-center justify-center text-[#E3C56A]">
                  <FiCpu size={16} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-white">Service HUB AI</h3>
                    <span
                      title={isAiOffline ? 'AI Service Unavailable' : 'AI Service Online'}
                      className={`w-2 h-2 rounded-full inline-block ${
                        isAiOffline ? 'bg-rose-400' : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    {isAiOffline ? 'AI service offline' : 'MobileNetV2 · Hybrid Diagnostics'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Credit balance pill */}
                <div className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white text-[11px] font-semibold flex items-center gap-1">
                  <span>💎</span>
                  <span>{creditBalance ? `${creditBalance.remainingCredits} / ${creditBalance.totalCredits}` : '500 / 500'}</span>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  aria-label="Close assistant"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center border-b border-neutral-200 dark:border-neutral-800 text-xs font-semibold bg-neutral-50 dark:bg-neutral-950/40">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2.5 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                  activeTab === 'chat'
                    ? 'border-[#E3C56A] text-[#B8860B] dark:text-[#E3C56A]'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                <FiMessageSquare size={13} />
                <span>Chat</span>
              </button>
              <button
                onClick={() => setActiveTab('diagnose')}
                className={`flex-1 py-2.5 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                  activeTab === 'diagnose'
                    ? 'border-[#E3C56A] text-[#B8860B] dark:text-[#E3C56A]'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                <FiCamera size={13} />
                <span>Diagnose Photo</span>
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-2.5 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                  activeTab === 'history'
                    ? 'border-[#E3C56A] text-[#B8860B] dark:text-[#E3C56A]'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                <FiClock size={13} />
                <span>History</span>
              </button>
            </div>

            {isAiOffline && (
              <div className="px-4 py-2 bg-rose-50 dark:bg-rose-950/30 border-b border-rose-200 dark:border-rose-900/50 text-[11px] text-rose-800 dark:text-rose-300 flex items-center justify-between gap-2">
                <span>AI service is currently unavailable. Check FastAPI status and retry.</span>
                <button
                  type="button"
                  onClick={() => healthQuery.refetch()}
                  className="shrink-0 font-bold underline hover:opacity-80"
                >
                  Retry
                </button>
              </div>
            )}

            {/* CREDITS EXHAUSTED VIEW (TASK 3) */}
            {isCreditsExhausted ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
                  <FiAlertTriangle size={32} />
                </div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  AI Credits Exhausted
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-2 max-w-xs leading-relaxed">
                  You have consumed all <strong>500 free AI credits</strong> allocated to your account.
                  New AI diagnostic and conversational requests are paused.
                </p>

                {/* Credit Stats Card */}
                <div className="w-full my-5 p-3.5 bg-neutral-50 dark:bg-neutral-800/60 rounded-2xl border border-neutral-200 dark:border-neutral-700 grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-neutral-400 block uppercase font-medium">Total</span>
                    <strong className="text-neutral-900 dark:text-neutral-100">{creditBalance?.totalCredits}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-400 block uppercase font-medium">Used</span>
                    <strong className="text-amber-600 dark:text-amber-400">{creditBalance?.usedCredits}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-400 block uppercase font-medium">Remaining</span>
                    <strong className="text-red-600 dark:text-red-400">0</strong>
                  </div>
                </div>

                <div className="w-full space-y-2">
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/profile');
                    }}
                    className="w-full bg-[#E3C56A] hover:bg-[#B8860B] text-neutral-950 font-bold py-2.5 rounded-xl text-xs transition-colors"
                  >
                    View Usage History in Profile
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-full text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 py-1.5"
                  >
                    Return to Service HUB
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* TAB 1: CONVERSATIONAL CHAT */}
                {activeTab === 'chat' && (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Chat Toolbar with New Chat button */}
                    <div className="px-3.5 py-1.5 bg-neutral-100/70 dark:bg-neutral-800/40 border-b border-neutral-200/60 dark:border-neutral-800 flex items-center justify-between text-[11px]">
                      <span className="text-neutral-500 dark:text-neutral-400">
                        {conversationId ? 'Active Conversation' : 'General AI Assistant'}
                      </span>
                      <button
                        onClick={handleNewConversation}
                        className="text-[#B8860B] dark:text-[#E3C56A] font-semibold hover:underline flex items-center gap-1"
                      >
                        <FiPlus size={12} />
                        <span>New Chat</span>
                      </button>
                    </div>

                    {/* Messages Scroll Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                              msg.sender === 'user'
                                ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 rounded-br-sm'
                                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-bl-sm border border-neutral-200/50 dark:border-neutral-700/50'
                            }`}
                          >
                            <p className="whitespace-pre-line">{msg.text}</p>
                            {msg.retryText && (
                              <button
                                onClick={() => handleSendMessage(msg.retryText)}
                                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                              >
                                Retry
                              </button>
                            )}
                            {msg.actionUrl && (
                              <button
                                onClick={() => {
                                  setIsOpen(false);
                                  router.push(msg.actionUrl!);
                                }}
                                className="mt-2.5 w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-neutral-950 font-bold px-3 py-1.5 rounded-lg text-[11px] flex items-center justify-center gap-1.5 hover:brightness-105 transition-all shadow-sm"
                              >
                                <span>{msg.actionLabel || 'Proceed to Service'}</span>
                                <FiArrowRight size={12} />
                              </button>
                            )}
                          </div>
                          <span className="text-[10px] text-neutral-400 mt-1 px-1">{msg.timestamp}</span>
                        </div>
                      ))}

                      {chatMutation.isPending && (
                        <div className="flex items-center gap-1.5 text-neutral-400 text-xs px-2 py-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E3C56A] animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E3C56A] animate-bounce [animation-delay:0.2s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E3C56A] animate-bounce [animation-delay:0.4s]" />
                          <span className="text-[11px] ml-1">AI generating response...</span>
                        </div>
                      )}
                      <div ref={chatBottomRef} />
                    </div>

                    {/* Quick Prompts Chips */}
                    <div className="px-3 py-1.5 bg-neutral-50 dark:bg-neutral-950/60 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
                      {QUICK_PROMPTS.map((prompt, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendMessage(prompt.query)}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-[11px] font-medium border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 transition-colors"
                        >
                          {prompt.label}
                        </button>
                      ))}
                    </div>

                    {/* Chat Input Bar */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMessage();
                      }}
                      className="p-3 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                        title="Upload Photo for Diagnosis (25 Credits)"
                      >
                        <FiCamera size={18} />
                      </button>
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask AI anything about Service HUB..."
                        className="flex-1 bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 text-xs rounded-xl px-3.5 py-2.5 outline-none focus:ring-1 focus:ring-[#E3C56A] transition-all"
                      />
                      <button
                        type="submit"
                        disabled={!input.trim() || chatMutation.isPending}
                        className="w-9 h-9 rounded-xl bg-[#E3C56A] disabled:opacity-40 text-neutral-950 flex items-center justify-center font-bold hover:bg-[#B8860B] transition-colors"
                        aria-label="Send message"
                      >
                        <FiSend size={15} />
                      </button>
                    </form>
                  </div>
                )}

                {/* TAB 2: IMAGE DIAGNOSIS */}
                {activeTab === 'diagnose' && (
                  <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto">
                    <div className="space-y-4">
                      <div className="text-center p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl">
                        <FiCamera className="w-8 h-8 mx-auto text-emerald-600 dark:text-emerald-400 mb-2" />
                        <h4 className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
                          AI Household Damage Diagnosis
                        </h4>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                          Our fine-tuned PyTorch MobileNetV2 neural network scans water leakage, damaged electrical sockets, AC faults, and carpentry breaks.
                        </p>
                      </div>

                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="cursor-pointer border-2 border-dashed border-[#E3C56A] hover:bg-[#FBF3DE]/30 dark:hover:bg-[#B8860B]/10 p-6 rounded-2xl text-center transition-all"
                      >
                        <FiCamera size={32} className="mx-auto text-[#B8860B] dark:text-[#E3C56A] mb-2" />
                        <span className="font-bold text-xs text-neutral-900 dark:text-neutral-100 block">
                          Click to Upload Problem Image
                        </span>
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 block">
                          JPEG, PNG, WEBP &middot; Up to 15MB
                        </span>
                      </div>

                      <div className="p-3.5 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-200 dark:border-neutral-700 text-xs space-y-1.5 text-neutral-600 dark:text-neutral-300">
                        <div className="flex items-center gap-2 font-semibold text-neutral-800 dark:text-neutral-200">
                          <FiCheckCircle className="text-emerald-500" size={14} />
                          <span>How It Connects to Booking</span>
                        </div>
                        <p className="text-[11px] leading-relaxed">
                          AI automatically identifies the issue, assigns severity (Emergency to Low), matches a catalog service, and prefills your booking with qualified nearby providers.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push('/request/describe-problem');
                      }}
                      className="w-full bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-neutral-950 font-bold py-3 rounded-xl text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition-all flex items-center justify-center gap-2 mt-4"
                    >
                      <span>Open Full Diagnostic Funnel</span>
                      <FiArrowRight size={14} />
                    </button>
                  </div>
                )}

                {/* TAB 3: CONVERSATION HISTORY */}
                {activeTab === 'history' && (
                  <div className="flex-1 p-4 overflow-y-auto space-y-2.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                        Past Conversations
                      </span>
                      <button
                        onClick={handleNewConversation}
                        className="text-xs font-semibold text-[#B8860B] dark:text-[#E3C56A] hover:underline flex items-center gap-1"
                      >
                        <FiPlus size={12} />
                        <span>Start Fresh</span>
                      </button>
                    </div>

                    {conversationsList && conversationsList.length > 0 ? (
                      conversationsList.map((conv) => (
                        <div
                          key={conv.id}
                          className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 hover:border-[#E3C56A] transition-all flex items-center justify-between group"
                        >
                          <div
                            onClick={() => handleSelectConversation(conv)}
                            className="cursor-pointer flex-1 mr-2"
                          >
                            <h5 className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 truncate">
                              {conv.title || 'Untitled Conversation'}
                            </h5>
                            <span className="text-[10px] text-neutral-400 mt-0.5 block">
                              {conv.message_count} messages &middot; {new Date(conv.updated_at).toLocaleDateString()}
                            </span>
                          </div>

                          <button
                            onClick={() => deleteConvMutation.mutate(conv.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-500 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                            title="Delete conversation"
                          >
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 text-xs text-neutral-400">
                        <FiClock size={28} className="mx-auto mb-2 opacity-40" />
                        <p>No saved conversation history yet.</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
