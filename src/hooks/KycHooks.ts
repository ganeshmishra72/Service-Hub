import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHasValidAuthSession } from "@/lib/auth-session";
import {
  deleteMyKycDocument,
  getAdminKycDocuments,
  getAdminProviderKycSummary,
  getMyKycDocuments,
  getMyKycSummary,
  reviewAdminKycDocument,
  uploadMyKycDocument,
  type KycDocumentResponse,
  type KycDocumentType,
  type ProviderKycSummaryResponse,
} from "@/service/KycService";

export type KycDocument = KycDocumentResponse;
export type ProviderKycSummary = ProviderKycSummaryResponse;

export const useProviderKycDocuments = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["provider-kyc-docs", "me"],
    queryFn: getMyKycDocuments,
    enabled: hasValidSession,
    retry: 1,
  });
};

export const useProviderKycSummary = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["provider-kyc-summary", "me"],
    queryFn: getMyKycSummary,
    enabled: hasValidSession,
    retry: 1,
  });
};

export const useUploadKycDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      type,
      file,
      onProgress,
    }: {
      type: KycDocumentType | string;
      file: File;
      onProgress?: (percent: number) => void;
    }) => uploadMyKycDocument(type, file, onProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-kyc-docs"] });
      queryClient.invalidateQueries({ queryKey: ["provider-kyc-summary"] });
      queryClient.invalidateQueries({ queryKey: ["providerProfile", "me"] });
      queryClient.invalidateQueries({ queryKey: ["providers"] });
    },
  });
};

export const useDeleteKycDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => deleteMyKycDocument(documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-kyc-docs"] });
      queryClient.invalidateQueries({ queryKey: ["provider-kyc-summary"] });
      queryClient.invalidateQueries({ queryKey: ["providerProfile", "me"] });
    },
  });
};

export const useAdminKycDocuments = (statusFilter?: string, providerId?: string) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["admin-kyc-docs", statusFilter, providerId],
    queryFn: () => getAdminKycDocuments(statusFilter, providerId),
    enabled: hasValidSession,
    retry: 1,
  });
};

export const useAdminProviderKycSummary = (providerId?: string | null) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["admin-kyc-summary", providerId],
    queryFn: () => getAdminProviderKycSummary(providerId as string),
    enabled: hasValidSession && !!providerId,
    retry: 1,
  });
};

export const useAdminReviewKycDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      documentId,
      status,
      reviewNotes,
    }: {
      documentId: string;
      status: "PENDING" | "VERIFIED" | "REJECTED";
      reviewNotes?: string;
    }) => reviewAdminKycDocument(documentId, status, reviewNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-kyc-docs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-kyc-summary"] });
      queryClient.invalidateQueries({ queryKey: ["providers"] });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
};
