import apicall from "@/config/APIConfig";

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

  const response = await apicall.post<AnalysisResponse>("/ai/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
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

  const response = await apicall.post<AnalysisResponse>("/ai/cnn/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

/**
 * Interactive Clarification Assistant for ambiguous detections.
 */
export const assistClarification = async (
  payload: ClarificationRequest
): Promise<ClarificationResponse> => {
  const response = await apicall.post<ClarificationResponse>("/ai/assist", payload);
  return response.data;
};

/**
 * Persist AI analysis in booking-service database.
 */
export const saveAIAnalysis = async (
  payload: PersistAIAnalysisRequest
): Promise<PersistedAIAnalysisResponse> => {
  const response = await apicall.post<PersistedAIAnalysisResponse>("/bookings/ai-analysis", payload);
  return response.data;
};

/**
 * Fetch customer's past AI diagnostic history.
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
  context?: Record<string, any>;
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

export const sendChatMessage = async (
  request: ChatMessageRequest
): Promise<ChatMessageResponse> => {
  const response = await apicall.post<ChatMessageResponse>("/ai/chat", request);
  return response.data;
};

export const getConversations = async (): Promise<ConversationSummary[]> => {
  const response = await apicall.get<ConversationSummary[]>("/ai/conversations");
  return response.data;
};

export const getConversation = async (
  conversationId: string
): Promise<ConversationDetail> => {
  const response = await apicall.get<ConversationDetail>(`/ai/conversations/${conversationId}`);
  return response.data;
};

export const deleteConversation = async (
  conversationId: string
): Promise<void> => {
  await apicall.delete(`/ai/conversations/${conversationId}`);
};

export const aiService = {
  analyzeProblemImage,
  analyzeWithCnnOnly,
  assistClarification,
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
export interface AIAnalysisResult {
  recommended_service_id: string;
  recommended_service_name: string;
  category: string;
  confidence: number;
  detected_issues: string[];
  urgency: "High" | "Normal";
  inference_engine: string;
}

export const analyzeMediaAndProblem = async (data: {
  description?: string;
  image_base64?: string;
}): Promise<AIAnalysisResult> => {
  return {
    recommended_service_id: "service-pipe-repair",
    recommended_service_name: "Pipe Repair & Leak Fixing",
    category: "PLUMBING",
    confidence: 88,
    detected_issues: ["pipe_leak"],
    urgency: "High",
    inference_engine: "CNN_DIRECT",
  };
};

export const classifyProblemText = async (description: string): Promise<AIAnalysisResult> => {
  return {
    recommended_service_id: "service-general-repair",
    recommended_service_name: "General Household Repair",
    category: "OTHER",
    confidence: 75,
    detected_issues: [description.slice(0, 30)],
    urgency: "Normal",
    inference_engine: "LANGCHAIN_FALLBACK",
  };
};
