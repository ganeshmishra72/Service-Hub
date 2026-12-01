import apicall from "@/config/APIConfig";

export interface SupportTicketItem {
  id: string;
  userId: string;
  userRole: string;
  category: string;
  subject: string;
  description: string;
  bookingId?: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSupportTicketData {
  category: string;
  subject: string;
  description: string;
  bookingId?: string;
}

export const getMySupportTickets = async (): Promise<SupportTicketItem[]> => {
  const response = await apicall.get<SupportTicketItem[]>("/providers/me/support/tickets");
  return response.data;
};

export const createSupportTicket = async (
  data: CreateSupportTicketData
): Promise<SupportTicketItem> => {
  const response = await apicall.post<SupportTicketItem>("/providers/me/support/tickets", data);
  return response.data;
};

export const closeSupportTicket = async (id: string): Promise<SupportTicketItem> => {
  const response = await apicall.patch<SupportTicketItem>(`/providers/me/support/tickets/${id}/close`);
  return response.data;
};
