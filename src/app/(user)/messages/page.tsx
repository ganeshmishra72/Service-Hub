"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiCpu, FiMessageSquare, FiSend, FiTrash2, FiPlus, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import Layout from "@/components/User/Layout";
import { AuthGuard } from "@/components/Common/AuthGuard";
import {
  useAIConversations,
  useAIConversation,
  useSendChatMessage,
  useDeleteAIConversation,
  useAICreditBalance,
  useAIHealth,
} from "@/hooks/AIHooks";
import { normalizeAiError } from "@/config/AIConfig";
import toast from "react-hot-toast";

export default function MessagesPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [chatError, setChatError] = useState<string | null>(null);

  const { data: balance } = useAICreditBalance();
  const aiHealthQuery = useAIHealth();
  const conversationsQuery = useAIConversations();
  const detailQuery = useAIConversation(selectedId || undefined);
  const sendChat = useSendChatMessage();
  const deleteConv = useDeleteAIConversation();

  const conversations = conversationsQuery.data ?? [];
  const messages = detailQuery.data?.messages ?? [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setChatError(null);
    sendChat.mutate(
      { message: text, conversation_id: selectedId || undefined },
      {
        onSuccess: (res) => {
          setDraft("");
          setSelectedId(res.conversation_id);
        },
        onError: (err: unknown) => {
          const msg = normalizeAiError(err).message;
          setChatError(msg);
          toast.error(msg);
        },
      }
    );
  };

  return (
    <AuthGuard allowedRoles={["CUSTOMER", "PROVIDER", "ADMIN"]}>
      <Layout>
        <div className="mx-auto max-w-5xl px-4 py-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
                Messages & AI Support
              </h1>
              <p className="text-sm text-neutral-500">
                Your persisted AI diagnostic conversations and support threads
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                  aiHealthQuery.isError
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {aiHealthQuery.isError ? "AI Offline" : "AI Online"}
              </span>
              {balance && (
                <span className="rounded-full border border-[#E3C56A] bg-[#FBF3DE] px-3 py-1 text-xs font-semibold text-[#96730B]">
                  {balance.remainingCredits} / {balance.totalCredits} AI Credits
                </span>
              )}
              <button
                onClick={() => setSelectedId(null)}
                className="flex items-center gap-1.5 rounded-xl bg-[#B8860B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#96730B]"
              >
                <FiPlus className="h-4 w-4" /> New Thread
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Sidebar list */}
            <div className="space-y-2 rounded-2xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
              <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Conversations ({conversations.length})
              </p>
              {conversationsQuery.isLoading && (
                <p className="p-3 text-xs text-neutral-400">Loading conversations...</p>
              )}
              {!conversationsQuery.isLoading && conversations.length === 0 && (
                <p className="p-3 text-xs text-neutral-500">
                  No conversations yet. Start typing on the right to begin.
                </p>
              )}
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setSelectedId(conv.id)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition ${
                    selectedId === conv.id
                      ? "bg-[#FBF3DE] text-[#96730B] dark:bg-[#B8860B]/20 dark:text-[#E3B341]"
                      : "hover:bg-neutral-50 dark:hover:bg-neutral-800"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{conv.title || "AI Conversation"}</p>
                    <p className="text-[11px] text-neutral-400">
                      {new Date(conv.updated_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConv.mutate(conv.id, {
                        onSuccess: () => {
                          if (selectedId === conv.id) setSelectedId(null);
                          toast.success("Conversation deleted");
                        },
                      });
                    }}
                    className="rounded p-1 text-neutral-400 hover:text-rose-600"
                    aria-label="Delete conversation"
                  >
                    <FiTrash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Thread view */}
            <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 md:col-span-2 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="min-h-[320px] max-h-[480px] space-y-3 overflow-y-auto pr-1">
                {!selectedId ? (
                  <div className="flex h-full flex-col items-center justify-center py-16 text-center text-neutral-500">
                    <FiCpu className="mb-2 h-8 w-8 text-[#B8860B]" />
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">
                      Start a new diagnostic or booking support thread
                    </p>
                    <p className="mt-1 text-xs">
                      Or choose an existing conversation on the left, or{" "}
                      <Link href="/bookings" className="text-[#B8860B] underline">
                        view your bookings
                      </Link>
                      .
                    </p>
                  </div>
                ) : detailQuery.isLoading ? (
                  <p className="py-12 text-center text-xs text-neutral-400">Loading messages...</p>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                          m.role === "user"
                            ? "bg-[#B8860B] text-white"
                            : "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {(aiHealthQuery.isError || chatError) && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  <span className="flex items-center gap-1.5">
                    <FiAlertTriangle className="h-4 w-4 shrink-0" />
                    {chatError || "AI service is currently unreachable. Start the FastAPI AI service or try again."}
                  </span>
                  <button
                    type="button"
                    onClick={() => aiHealthQuery.refetch()}
                    className="inline-flex shrink-0 items-center gap-1 font-semibold underline"
                  >
                    <FiRefreshCw className="h-3 w-3" /> Retry
                  </button>
                </div>
              )}

              <form onSubmit={handleSend} className="mt-4 flex items-center gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
                <FiMessageSquare className="h-4 w-4 text-neutral-400" />
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about repairs, diagnostics, or booking help..."
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendChat.isPending || !draft.trim()}
                  className="flex items-center gap-1.5 rounded-xl bg-[#B8860B] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <FiSend className="h-3.5 w-3.5" />
                  {sendChat.isPending ? "Sending..." : "Send"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </Layout>
    </AuthGuard>
  );
}
