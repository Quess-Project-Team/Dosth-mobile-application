import api from './api';
import type {
  BookingBill,
  CreatePaymentOrderRequest,
  PaymentOrderResponse,
  PaymentStatusResponse,
} from '../types/customer';

export const paymentService = {
  async getBookingBill(bookingId: number): Promise<BookingBill> {
    const response = await api.get<BookingBill>(`/bookings/${bookingId}/bill`);
    return response.data;
  },

  async createPaymentOrder(bookingId: number): Promise<PaymentOrderResponse> {
    const payload: CreatePaymentOrderRequest = { bookingId };
    const response = await api.post<PaymentOrderResponse>('/payments/order', payload);
    return response.data;
  },

  async verifyPayment(params: {
    paymentId?: number;
    orderId?: string;
  }): Promise<PaymentStatusResponse> {
    const response = await api.post<PaymentStatusResponse>('/payments/verify', null, {
      params,
    });
    return response.data;
  },
};
