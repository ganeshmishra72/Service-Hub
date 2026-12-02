import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMySupportTickets,
  createSupportTicket,
  closeSupportTicket,
  CreateSupportTicketData,
} from "@/service/SupportService";
import { useHasValidAuthSession } from "@/lib/auth-session";

export const useMySupportTickets = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["supportTickets", "me"],
    queryFn: getMySupportTickets,
    enabled: hasValidSession,
  });
};

export const useCreateSupportTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSupportTicketData) => createSupportTicket(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["supportTickets", "me"] });
    },
  });
};

export const useCloseSupportTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => closeSupportTicket(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["supportTickets", "me"] });
    },
  });
};
