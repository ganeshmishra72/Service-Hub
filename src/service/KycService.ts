import axios from "axios";
import apicall from "@/config/APIConfig";
import type { VerificationStatus } from "@/types/provider";

export type KycDocumentType =
  | "AADHAAR"
  | "PAN"
  | "IDENTITY_PROOF"
  | "ADDRESS_PROOF"
  | "TRADE_LICENSE";

export type KycDocumentStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface KycDocumentResponse {
  id: string;
  providerId: string;
  documentType: KycDocumentType | string;
  documentLabel: string;
  required: boolean;
  storageProvider: string | null;
  originalFilename: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  status: KycDocumentStatus | string;
  reviewNotes: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
  downloadPath: string;
  signedUrlPath: string;
}

export interface ProviderKycSummaryResponse {
  providerProfileId: string;
  verificationStatus: VerificationStatus;
  requiredDocuments: string[];
  missingRequiredDocuments: string[];
  uploadedCount: number;
  pendingCount: number;
  verifiedCount: number;
  rejectedCount: number;
  documents: KycDocumentResponse[];
}

export interface KycSignedUrlResponse {
  documentId: string;
  signedUrl: string;
  expiresInSeconds: number;
}

export const KYC_DOCUMENT_TYPE_OPTIONS: {
  value: KycDocumentType;
  label: string;
  required: boolean;
  description: string;
}[] = [
  {
    value: "AADHAAR",
    label: "Aadhaar Card",
    required: true,
    description: "Front/back combined PDF or clear photo (Required)",
  },
  {
    value: "PAN",
    label: "PAN Card",
    required: true,
    description: "Clear photo or PDF of Permanent Account Number card (Required)",
  },
  {
    value: "IDENTITY_PROOF",
    label: "Additional Government ID",
    required: false,
    description: "Passport, Driving License, or Voter ID (Optional)",
  },
  {
    value: "ADDRESS_PROOF",
    label: "Address Proof",
    required: false,
    description: "Utility bill, bank passbook, or rental agreement (Optional)",
  },
  {
    value: "TRADE_LICENSE",
    label: "Trade License / Skill Certificate",
    required: false,
    description: "Trade license or technical qualification certificate (Optional)",
  },
];

export const MAX_KYC_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_KYC_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

function stripApiV1Prefix(path: string): string {
  return path.startsWith("/api/v1/") ? path.slice("/api/v1".length) : path;
}

export function normalizeKycError(error: unknown, fallback = "KYC request failed."): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as { message?: string; detail?: string } | undefined;
    if (data?.message) return data.message;
    if (data?.detail) return data.detail;
    if (status === 413) return "File size exceeds the 10 MB KYC upload limit.";
    if (status === 403) return "You do not have permission for this KYC action.";
    if (status === 502 || status === 503) {
      return "Private Supabase KYC storage is currently unavailable. Check SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_KYC_BUCKET in backend configuration.";
    }
    return error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export const getMyKycDocuments = async (): Promise<KycDocumentResponse[]> => {
  const res = await apicall.get<KycDocumentResponse[]>("/providers/me/kyc");
  return res.data;
};

export const getMyKycSummary = async (): Promise<ProviderKycSummaryResponse> => {
  const res = await apicall.get<ProviderKycSummaryResponse>("/providers/me/kyc/summary");
  return res.data;
};

export const uploadMyKycDocument = async (
  type: KycDocumentType | string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<KycDocumentResponse> => {
  const formData = new FormData();
  formData.append("type", type);
  formData.append("file", file, file.name);

  const res = await apicall.post<KycDocumentResponse>("/providers/me/kyc", formData, {
    timeout: 60000,
    onUploadProgress: (evt) => {
      if (onProgress && evt.total && evt.total > 0) {
        onProgress(Math.min(100, Math.round((evt.loaded * 100) / evt.total)));
      }
    },
  });
  return res.data;
};

export const getMyKycSignedUrl = async (documentId: string): Promise<KycSignedUrlResponse> => {
  const res = await apicall.get<KycSignedUrlResponse>(
    `/providers/me/kyc/documents/${documentId}/signed-url`
  );
  return res.data;
};

export const deleteMyKycDocument = async (documentId: string): Promise<void> => {
  await apicall.delete(`/providers/me/kyc/documents/${documentId}`);
};

export const downloadKycDocumentBlob = async (
  downloadPath: string
): Promise<{ blob: Blob; contentType: string }> => {
  try {
    const res = await apicall.get<Blob>(stripApiV1Prefix(downloadPath), {
      responseType: "blob",
      timeout: 30000,
    });
    return {
      blob: res.data,
      contentType:
        typeof res.headers["content-type"] === "string"
          ? res.headers["content-type"]
          : res.data.type || "application/octet-stream",
    };
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const parsed = JSON.parse(text) as { message?: string; detail?: string };
        if (parsed.message || parsed.detail) {
          throw new Error(parsed.message || parsed.detail);
        }
      } catch (inner) {
        if (inner instanceof Error && inner.message && !inner.message.startsWith("Unexpected")) {
          throw inner;
        }
      }
    }
    throw err;
  }
};

// Admin KYC APIs
export const getAdminKycDocuments = async (
  statusFilter?: string,
  providerId?: string
): Promise<KycDocumentResponse[]> => {
  const res = await apicall.get<KycDocumentResponse[]>("/admin/kyc", {
    params: {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(providerId ? { providerId } : {}),
    },
  });
  return res.data;
};

export const getAdminProviderKycSummary = async (
  providerId: string
): Promise<ProviderKycSummaryResponse> => {
  const res = await apicall.get<ProviderKycSummaryResponse>(`/admin/kyc/provider/${providerId}`);
  return res.data;
};

export const reviewAdminKycDocument = async (
  documentId: string,
  status: "PENDING" | "VERIFIED" | "REJECTED",
  reviewNotes?: string
): Promise<KycDocumentResponse> => {
  const res = await apicall.patch<KycDocumentResponse>(`/admin/kyc/${documentId}/review`, {
    status,
    reviewNotes: reviewNotes?.trim() || undefined,
  });
  return res.data;
};

export const getAdminKycSignedUrl = async (documentId: string): Promise<KycSignedUrlResponse> => {
  const res = await apicall.get<KycSignedUrlResponse>(`/admin/kyc/${documentId}/signed-url`);
  return res.data;
};
