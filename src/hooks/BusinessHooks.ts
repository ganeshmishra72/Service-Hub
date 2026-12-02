import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apicall from '@/config/APIConfig';
import { useHasValidAuthSession } from '@/lib/auth-session';

export interface ProviderSkill {
  id: string;
  providerId: string;
  name: string;
  expertise: string;
  certifications: string;
  yearsExperience: number;
}

export interface ProviderPricing {
  id: string;
  providerId: string;
  serviceCategory: string;
  serviceName: string;
  startingPrice: number;
  hourlyPrice: number | null;
}

export interface ProviderHoliday {
  id: string;
  providerId: string;
  name: string;
  date: string;
  type: string;
}

export const useProviderSkills = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ['provider-skills', 'me'],
    queryFn: async () => {
      const res = await apicall.get<ProviderSkill[]>('/providers/me/business/skills');
      return res.data;
    },
    enabled: hasValidSession,
  });
};

export const useAddProviderSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (skill: Partial<ProviderSkill>) => apicall.post('/providers/me/business/skills', skill),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-skills'] }),
  });
};

export const useRemoveProviderSkill = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.delete('/providers/me/business/skills/' + id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-skills'] }),
  });
};

export const useProviderPricing = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ['provider-pricing', 'me'],
    queryFn: async () => {
      const res = await apicall.get<ProviderPricing[]>('/providers/me/business/pricing');
      return res.data;
    },
    enabled: hasValidSession,
  });
};

export const useAddProviderPricing = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pricing: Partial<ProviderPricing>) => apicall.post('/providers/me/business/pricing', pricing),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-pricing'] }),
  });
};

export const useRemoveProviderPricing = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.delete('/providers/me/business/pricing/' + id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-pricing'] }),
  });
};

export const useProviderHolidays = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ['provider-holidays', 'me'],
    queryFn: async () => {
      const res = await apicall.get<ProviderHoliday[]>('/providers/me/business/holidays');
      return res.data;
    },
    enabled: hasValidSession,
  });
};

export const useAddProviderHoliday = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (holiday: Partial<ProviderHoliday>) => apicall.post('/providers/me/business/holidays', holiday),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-holidays'] }),
  });
};

export const useRemoveProviderHoliday = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.delete('/providers/me/business/holidays/' + id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-holidays'] }),
  });
};

export interface ProviderCoverage {
  id: string;
  providerId: string;
  serviceId: string;
  radiusKm: number;
  isActive: boolean;
}

export const useProviderCoverage = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ['provider-coverage', 'me'],
    queryFn: async () => {
      const res = await apicall.get<ProviderCoverage[]>('/providers/me/coverage');
      return res.data;
    },
    enabled: hasValidSession,
  });
};

export const useCreateCoverage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { serviceId: string; radiusKm: number }) => apicall.post('/providers/me/coverage', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-coverage'] }),
  });
};

export const useUpdateCoverage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { radiusKm?: number; isActive?: boolean } }) =>
      apicall.put(`/providers/me/coverage/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-coverage'] }),
  });
};

export const useDeleteCoverage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.delete(`/providers/me/coverage/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['provider-coverage'] }),
  });
};

