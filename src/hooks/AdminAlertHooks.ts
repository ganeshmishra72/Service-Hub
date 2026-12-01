import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apicall from "@/config/APIConfig";
import { AdminAlertItem } from "@/types/adminAlerts";

export const useAdminAlerts = () => {
  return useQuery({
    queryKey: ["admin-alerts"],
    queryFn: async () => {
      const res = await apicall.get<AdminAlertItem[]>("/admin/alerts");
      return res.data;
    },
    refetchInterval: 30000,
  });
};

export const useResolveAlert = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.patch(`/admin/alerts/${id}/resolve`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-alerts"] }),
  });
};

export const useDismissAlert = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.delete(`/admin/alerts/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-alerts"] }),
  });
};
