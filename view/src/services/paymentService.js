import { api } from "../utils/api";

export const paymentService = {
  getMine: () => api.get("/payments/mine"),
  getOrganizerPayments: () => api.get("/organizer/payments"),
  getRevenueAnalytics: (period) => api.get(`/organizer/payments/analytics?period=${period}`),
  markCashPaid: (bookingId) => api.patch(`/organizer/payments/${bookingId}/mark-cash-paid`, {}),
  markCashRefunded: (bookingId) => api.patch(`/organizer/payments/${bookingId}/mark-cash-refunded`, {}),
  cancel: (bookingId) => api.patch(`/organizer/payments/${bookingId}/cancel`, {}),
};
