import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apicall from '@/config/APIConfig';

export interface KycDocument {
  id: string;
  providerId: string;
  documentType: string;
  documentUrl: string;
  status: string;
  reviewNotes: string | null;
  createdAt: string;
}

export const useAdminKycDocuments = (statusFilter?: string) => {
  return useQuery({
    queryKey: ['admin-kyc-docs', statusFilter],
    queryFn: async () => {
      const url = statusFilter ? "/admin/kyc?status=" + statusFilter : "/admin/kyc";
      const res = await apicall.get<KycDocument[]>(url);
      return res.data;
    },
  });
};

export const useProviderKycDocuments = () => {
  return useQuery({
    queryKey: ['provider-kyc-docs', 'me'],
    queryFn: async () => {
      const res = await apicall.get<KycDocument[]>('/providers/me/kyc');
      return res.data;
    },
  });
};

