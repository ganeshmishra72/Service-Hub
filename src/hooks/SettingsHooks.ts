import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSystemSettings, updateSystemSettings } from "@/service/SettingsService";
import { useHasValidAuthSession } from "@/lib/auth-session";

export const useSystemSettings = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery({
    queryKey: ["admin", "settings"],
    queryFn: getSystemSettings,
    enabled: hasValidSession,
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
