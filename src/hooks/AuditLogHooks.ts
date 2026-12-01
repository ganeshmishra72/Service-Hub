import { useQuery } from "@tanstack/react-query";
import { getAuditLogs, AuditLogItem } from "@/service/AuditLogService";

export const useAuditLogs = () => {
  return useQuery<AuditLogItem[]>({
    queryKey: ["admin", "audit-logs"],
    queryFn: getAuditLogs,
    refetchInterval: 30000,
  });
};
