import apicall, { isBackendBaseUrlValid } from "@/config/APIConfig";
import aiApicall, { AI_API_ORIGIN } from "@/config/AIConfig";

export interface AlternativePrediction {
  problem: string;
  confidence: number;
}

export interface PredictionResult {
  category: string;
  problem: string;
  confidence: number;
  alternatives: AlternativePrediction[];
}

export interface ServiceRecommendation {
  service: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  estimated_duration_minutes?: number;
  skills_required?: string[];
  category_id?: string;
  category_name?: string;
  service_id?: string;
  service_name?: string;
  base_price?: number;
  severity?: string;
}

export interface AnalysisResponse {
  request_id: string;
  timestamp: string;
  status: "ACCEPTED" | "NEEDS_CONFIRMATION" | "LOW_CONFIDENCE";
  prediction: PredictionResult;
  recommendation: ServiceRecommendation;
  explanation: string;
  follow_up_question?: string | null;
  action_message: string;
  execution_path?: string;
}

export interface AiHealthStatus {
  status: string;
  service: string;
  version: string;
  model: string;
  gemini_key_configured: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ClarificationRequest {
  request_id: string;
  category?: string;
  previous_problem?: string;
  customer_message: string;
  history?: ChatMessage[];
}

export interface ClarificationResponse {
  request_id: string;
  reply_message: string;
  is_resolved: boolean;
  updated_prediction?: PredictionResult;
  updated_recommendation?: ServiceRecommendation;
  next_action?: string;
}

export interface PersistAIAnalysisRequest {
  customerId?: string;
  bookingId?: string;
  imageReference?: string;
  predictedProblem?: string;
  predictedClass?: string;
  confidence?: number;
  severity?: string;
  recommendedCategoryId?: string;
  recommendedCategoryName?: string;
  recommendedServiceId?: string;
  recommendedServiceName?: string;
  explanation?: string;
  modelVersion?: string;
  processingStatus?: string;
}

export interface PersistedAIAnalysisResponse {
  id: string;
  customerId: string;
  bookingId?: string;
  imageReference?: string;
  predictedProblem?: string;
  predictedClass?: string;
  confidence?: number;
  severity?: string;
  recommendedCategoryId?: string;
  recommendedCategoryName?: string;
  recommendedServiceId?: string;
  recommendedServiceName?: string;
  explanation?: string;
  modelVersion?: string;
  processingStatus?: string;
  createdAt: string;
}

function assertValidAnalysisResponse(data: unknown): AnalysisResponse {
  const candidate = data as AnalysisResponse | null | undefined;
  if (
    !candidate ||
    typeof candidate !== "object" ||
    !candidate.prediction ||
    typeof candidate.prediction.problem !== "string" ||
    !candidate.recommendation ||
    typeof candidate.recommendation.service !== "string"
  ) {
    throw new Error("Invalid AI diagnostic response format received from AI service.");
  }
  return candidate;
}

/**
 * Checks whether the separate FastAPI AI service is reachable and healthy.
 */
export const checkAiHealth = async (): Promise<AiHealthStatus> => {
  if (AI_API_ORIGIN) {
    try {
      const response = await aiApicall.get<AiHealthStatus>("/health", {
        timeout: 5000,
      });
      if (response.data && response.data.status === "ok") {
        return response.data;
      }
    } catch {
      // Fall through to gateway /api/v1/ai/health if gateway is reachable
      if (!isBackendBaseUrlValid()) {
        throw new Error("AI service is currently unreachable.");
      }
    }
  }
  const gwResponse = await apicall.get<AiHealthStatus>("/ai/health", {
    timeout: 5000,
  });
  if (!gwResponse.data || gwResponse.data.status !== "ok") {
    throw new Error("Invalid AI health response received from AI service.");
  }
  return gwResponse.data;
};

/**
 * Fetches supported diagnostic problem taxonomy from the FastAPI AI service.
 */
export const getAiCategories = async (): Promise<{ categories: Record<string, string[]> }> => {
  const response = await aiApicall.get<{ categories: Record<string, string[]> }>("/categories");
  return response.data;
};

/**
 * Analyzes uploaded household problem image using Computer Vision & AI Diagnostic Engine.
 */
export const analyzeProblemImage = async (
  file: File | Blob,
  description?: string,
  mode: string = "hybrid"
): Promise<AnalysisResponse> => {
  const formData = new FormData();
  formData.append("image", file, file instanceof File ? file.name : "problem.jpg");
  if (description && description.trim()) {
    formData.append("description", description.trim());
  }
  formData.append("mode", mode);

  const response = await aiApicall.post<AnalysisResponse>("/analyze", formData);
  return assertValidAnalysisResponse(response.data);
};

/**
 * Rapid local CNN-only inference (sub-50ms) using MobileNetV2.
 */
export const analyzeWithCnnOnly = async (
  file: File | Blob,
  description?: string
): Promise<AnalysisResponse> => {
  const formData = new FormData();
  formData.append("image", file, file instanceof File ? file.name : "problem.jpg");
  if (description && description.trim()) {
    formData.append("description", description.trim());
  }

  const response = await aiApicall.post<AnalysisResponse>("/cnn/analyze", formData);
  return assertValidAnalysisResponse(response.data);
};

/**
 * Direct LangChain multimodal reasoning + contradiction detection endpoint.
 */
export const analyzeWithLangchain = async (
  file: File | Blob,
  description?: string
): Promise<AnalysisResponse> => {
  const formData = new FormData();
  formData.append("image", file, file instanceof File ? file.name : "problem.jpg");
  if (description && description.trim()) {
    formData.append("description", description.trim());
  }

  const response = await aiApicall.post<AnalysisResponse>("/langchain/analyze", formData);
  return assertValidAnalysisResponse(response.data);
};

/**
 * Interactive Clarification Assistant for follow-up questions.
 */
export const assistClarification = async (
  payload: ClarificationRequest
): Promise<ClarificationResponse> => {
  const response = await aiApicall.post<ClarificationResponse>("/assist", payload);
  if (!response.data || typeof response.data.reply_message !== "string") {
    throw new Error("Invalid AI clarification response format received.");
  }
  return response.data;
};

/**
 * Telemetry stats for hybrid AI tier routing.
 */
export const getHybridRoutingStats = async (): Promise<{
  status: string;
  routing_metrics: Record<string, unknown>;
}> => {
  const response = await aiApicall.get("/routing/stats");
  return response.data;
};

/**
 * Persist AI analysis in booking-service database (through Java API Gateway).
 */
export const saveAIAnalysis = async (
  payload: PersistAIAnalysisRequest
): Promise<PersistedAIAnalysisResponse> => {
  const response = await apicall.post<PersistedAIAnalysisResponse>("/bookings/ai-analysis", payload);
  return response.data;
};

/**
 * Fetch customer's past AI diagnostic history (through Java API Gateway).
 */
export const getCustomerAIAnalyses = async (
  customerId: string
): Promise<PersistedAIAnalysisResponse[]> => {
  const response = await apicall.get<PersistedAIAnalysisResponse[]>(
    `/bookings/ai-analysis/customer/${customerId}`
  );
  return response.data;
};

export const linkAnalysisToBooking = async (
  analysisId: string,
  bookingId: string
): Promise<PersistedAIAnalysisResponse> => {
  const response = await apicall.patch<PersistedAIAnalysisResponse>(
    `/bookings/ai-analysis/${analysisId}/link-booking/${bookingId}`
  );
  return response.data;
};

export interface AICreditBalance {
  userId: string;
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  isExhausted: boolean;
  updatedAt: string;
}

export interface AICreditTransaction {
  id: string;
  amount: number;
  actionType: string;
  description: string;
  remainingBalanceAfter: number;
  createdAt: string;
}

export interface AICreditUsageSummary {
  balance: AICreditBalance;
  recentTransactions: AICreditTransaction[];
  totalTransactions: number;
  diagnosisTransactions: number;
  chatTransactions: number;
}

export interface ChatMessageRequest {
  message: string;
  conversation_id?: string;
  context?: Record<string, unknown>;
}

export interface ChatMessageResponse {
  conversation_id: string;
  reply: string;
  suggested_actions: { label: string; url: string }[];
  credits_deducted: number;
  remaining_credits: number;
  timestamp: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface ConversationDetail {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: {
    id: string;
    role: "user" | "assistant";
    content: string;
    created_at: string;
    tokens_used?: number;
    credits_deducted?: number;
  }[];
}

// AI Credit management lives in user-service via Java API Gateway
export const getCreditBalance = async (): Promise<AICreditBalance> => {
  const response = await apicall.get<AICreditBalance>("/ai/credits/balance");
  return response.data;
};

export const getCreditHistory = async (): Promise<AICreditTransaction[]> => {
  const response = await apicall.get<AICreditTransaction[]>("/ai/credits/history");
  return response.data;
};

export const getCreditUsageSummary = async (): Promise<AICreditUsageSummary> => {
  const response = await apicall.get<AICreditUsageSummary>("/ai/credits/usage");
  return response.data;
};

// AI Conversational Assistant endpoints live in separate FastAPI AI service
export const sendChatMessage = async (
  request: ChatMessageRequest
): Promise<ChatMessageResponse> => {
  const response = await aiApicall.post<ChatMessageResponse>("/chat", request);
  if (!response.data || typeof response.data.reply !== "string" || !response.data.conversation_id) {
    throw new Error("Invalid AI chat response format received.");
  }
  return response.data;
};

export const getConversations = async (): Promise<ConversationSummary[]> => {
  const response = await aiApicall.get<ConversationSummary[]>("/conversations");
  if (!Array.isArray(response.data)) {
    throw new Error("Invalid AI conversations response format received.");
  }
  return response.data;
};

export const getConversation = async (
  conversationId: string
): Promise<ConversationDetail> => {
  const response = await aiApicall.get<ConversationDetail>(`/conversations/${conversationId}`);
  if (!response.data || !Array.isArray(response.data.messages)) {
    throw new Error("Invalid AI conversation detail format received.");
  }
  return response.data;
};

export const deleteConversation = async (conversationId: string): Promise<void> => {
  await aiApicall.delete(`/conversations/${conversationId}`);
};

export const aiService = {
  checkAiHealth,
  getAiCategories,
  analyzeProblemImage,
  analyzeWithCnnOnly,
  analyzeWithLangchain,
  assistClarification,
  getHybridRoutingStats,
  saveAIAnalysis,
  getCustomerAIAnalyses,
  linkAnalysisToBooking,
  getCreditBalance,
  getCreditHistory,
  getCreditUsageSummary,
  sendChatMessage,
  getConversations,
  getConversation,
  deleteConversation,
};
