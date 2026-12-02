import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHasValidAuthSession } from "@/lib/auth-session";
import {
  analyzeProblemImage,
  analyzeWithCnnOnly,
  assistClarification,
  saveAIAnalysis,
  getCustomerAIAnalyses,
  getCreditBalance,
  getCreditHistory,
  getCreditUsageSummary,
  sendChatMessage,
  getConversations,
  getConversation,
  deleteConversation,
  analyzeMediaAndProblem,
  classifyProblemText,
  ChatMessageRequest,
  AnalysisResponse,
  ClarificationRequest,
  PersistAIAnalysisRequest,
} from "@/service/AIService";

export const useAnalyzeProblemImage = () => {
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
  });
};

export const useAnalyzeWithCnnOnly = () => {
  return useMutation({
    mutationFn: ({ file, description }: { file: File | Blob; description?: string }) =>
      analyzeWithCnnOnly(file, description),
  });
};

export const useAssistClarification = () => {
  return useMutation({
    mutationFn: (payload: ClarificationRequest) => assistClarification(payload),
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

// Legacy stubs for existing pages
export const useAIAnalysis = () => {
  return useMutation({
    mutationFn: (data: { description?: string; image_base64?: string }) =>
      analyzeMediaAndProblem(data),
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
