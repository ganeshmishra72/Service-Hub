import apicall from "@/config/APIConfig";

export interface AuditLogItem {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  ipAddress?: string;
  status: string;
  timestamp: string;
}

export const getAuditLogs = async (): Promise<AuditLogItem[]> => {
  const response = await apicall.get<AuditLogItem[]>("/admin/audit-logs");
  return response.data;
};
