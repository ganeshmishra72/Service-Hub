import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apicall from '@/config/APIConfig';
import { useHasValidAuthSession } from '@/lib/auth-session';

export interface BookingMaterial {
  id: string;
  bookingId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface BookingImage {
  id: string;
  bookingId: string;
  phase: string;
  name: string;
  url: string;
}

export interface CompleteBookingPayload {
  id: string;
  finalPrice?: number;
}

// --- MATERIALS HOOKS ---

export const useExecutionMaterials = (bookingId: string) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ['execution-materials', bookingId],
    queryFn: async () => {
      const res = await apicall.get<BookingMaterial[]>(`/bookings/${bookingId}/execution/materials`);
      return res.data;
    },
    enabled: hasValidSession && !!bookingId,
  });
};

export const useAddExecutionMaterial = (bookingId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (material: Partial<BookingMaterial>) =>
      apicall.post(`/bookings/${bookingId}/execution/materials`, material),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['execution-materials', bookingId] }),
  });
};

export const useRemoveExecutionMaterial = (bookingId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      apicall.delete(`/bookings/${bookingId}/execution/materials/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['execution-materials', bookingId] }),
  });
};

// --- IMAGES HOOKS ---

export const useExecutionImages = (bookingId: string) => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ['execution-images', bookingId],
    queryFn: async () => {
      const res = await apicall.get<BookingImage[]>(`/bookings/${bookingId}/execution/images`);
      return res.data;
    },
    enabled: hasValidSession && !!bookingId,
  });
};

export const useAddExecutionImage = (bookingId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (image: Partial<BookingImage>) =>
      apicall.post(`/bookings/${bookingId}/execution/images`, image),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['execution-images', bookingId] }),
  });
};

// --- COMPLETE JOB HOOK ---

export const useCompleteJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, finalPrice }: CompleteBookingPayload) =>
      apicall.post(`/bookings/${id}/complete`, { finalPrice }),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['execution-materials', variables.id] });
      qc.invalidateQueries({ queryKey: ['execution-images', variables.id] });
      qc.invalidateQueries({ queryKey: ['admin-cities'] }); // Or your main booking details queryKey
    },
  });
};