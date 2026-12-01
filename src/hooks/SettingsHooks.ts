import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSystemSettings, updateSystemSettings } from "@/service/SettingsService";

export const useSystemSettings = () => {
  return useQuery({
    queryKey: ["admin", "settings"],
    queryFn: getSystemSettings,
  });
};

export const useUpdateSystemSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: Record<string, string>) => updateSystemSettings(settings),
    onSuccess: (updated) => {
      qc.setQueryData(["admin", "settings"], updated);
    },
  });
};
