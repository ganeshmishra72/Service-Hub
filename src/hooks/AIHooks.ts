import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHasValidAuthSession } from "@/lib/auth-session";
import {
  analyzeProblemImage,
  analyzeWithCnnOnly,
  analyzeWithLangchain,
  assistClarification,
  checkAiHealth,
  deleteConversation,
  getAiCategories,
  getConversation,
  getConversations,
  getCreditBalance,
  getCreditHistory,
  getCreditUsageSummary,
  getCustomerAIAnalyses,
  getHybridRoutingStats,
  saveAIAnalysis,
  sendChatMessage,
  type ChatMessageRequest,
  type ClarificationRequest,
  type PersistAIAnalysisRequest,
} from "@/service/AIService";

export const useAIHealth = (enabled = true) => {
  return useQuery({
    queryKey: ["ai-health"],
    queryFn: checkAiHealth,
    enabled,
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
};

export const useAICategories = () => {
  return useQuery({
    queryKey: ["ai-categories"],
    queryFn: getAiCategories,
    retry: 1,
    staleTime: 5 * 60_000,
  });
};

export const useAnalyzeProblemImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      file,
      description,
      mode = "hybrid",
    }: {
      file: File | Blob;
      description?: string;
      mode?: string;
    }) => analyzeProblemImage(file, description, mode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-credits-balance"] });
    },
  });
};

export const useAnalyzeWithCnnOnly = () => {
  return useMutation({
    mutationFn: ({ file, description }: { file: File | Blob; description?: string }) =>
      analyzeWithCnnOnly(file, description),
  });
};

export const useAnalyzeWithLangchain = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, description }: { file: File | Blob; description?: string }) =>
      analyzeWithLangchain(file, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-credits-balance"] });
    },
  });
};

export const useAssistClarification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClarificationRequest) => assistClarification(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-credits-balance"] });
    },
  });
};

export const useHybridRoutingStats = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-routing-stats"],
    queryFn: getHybridRoutingStats,
    enabled: hasValidSession,
    retry: 1,
  });
};

export const useSaveAIAnalysis = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PersistAIAnalysisRequest) => saveAIAnalysis(payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["ai-analysis", vars.customerId] });
    },
  });
};

export const useCustomerAIAnalyses = (customerId?: string) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-analysis", customerId],
    queryFn: () => getCustomerAIAnalyses(customerId!),
    enabled: hasValidSession && !!customerId,
  });
};

export const useAICreditBalance = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-credits-balance"],
    queryFn: getCreditBalance,
    enabled: hasValidSession,
    refetchOnWindowFocus: false,
  });
};

export const useAICreditHistory = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-credits-history"],
    queryFn: getCreditHistory,
    enabled: hasValidSession,
  });
};

export const useAICreditUsageSummary = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-credits-usage"],
    queryFn: getCreditUsageSummary,
    enabled: hasValidSession,
  });
};

export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: ChatMessageRequest) => sendChatMessage(request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["ai-credits-balance"] });
      queryClient.invalidateQueries({ queryKey: ["ai-conversations"] });
      if (data.conversation_id) {
        queryClient.invalidateQueries({ queryKey: ["ai-conversation", data.conversation_id] });
      }
    },
  });
};

export const useAIConversations = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-conversations"],
    queryFn: getConversations,
    enabled: hasValidSession,
    retry: 1,
  });
};

export const useAIConversation = (id?: string) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["ai-conversation", id],
    queryFn: () => getConversation(id!),
    enabled: hasValidSession && !!id,
  });
};

export const useDeleteAIConversation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteConversation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-conversations"] });
    },
  });
};
