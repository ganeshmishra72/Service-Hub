import { useQuery } from "@tanstack/react-query";
import { getAuditLogs, AuditLogItem } from "@/service/AuditLogService";
import { useHasValidAuthSession } from "@/lib/auth-session";

export const useAuditLogs = () => {
  const hasValidSession = useHasValidAuthSession();
  return useQuery<AuditLogItem[]>({
    queryKey: ["admin", "audit-logs"],
    queryFn: getAuditLogs,
    enabled: hasValidSession,
    refetchInterval: hasValidSession ? 30000 : false,
  });
};
