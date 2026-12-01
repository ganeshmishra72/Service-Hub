import apicall from "@/config/APIConfig";

export const getSystemSettings = async (): Promise<Record<string, string>> => {
  const response = await apicall.get<Record<string, string>>("/admin/settings");
  return response.data;
};

export const updateSystemSettings = async (settings: Record<string, string>): Promise<Record<string, string>> => {
  const response = await apicall.post<Record<string, string>>("/admin/settings", settings);
  return response.data;
};
