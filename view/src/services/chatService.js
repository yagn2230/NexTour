import { api } from "../utils/api";

export const chatService = {
  getConversations: () => api.get("/chat/conversations"),
  getMessages: (conversationId, limit = 50, before) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (before) params.set("before", before);
    return api.get(`/chat/conversations/${conversationId}/messages?${params}`);
  },
  sendMessage: (conversationId, message) => api.post(`/chat/conversations/${conversationId}/messages`, { message }),
  markRead: (conversationId) => api.patch(`/chat/conversations/${conversationId}/read`, {}),
};
