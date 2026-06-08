import { PaymentStatus } from '@features/checkout/enums/payment-status.enum';
import { TicketType } from '@features/checkout/enums/ticket-type.enum';

export interface PurchaseTicketResponse {
  orderId: string;
  movieSessionId: string;
  movieTitle: string;
  cinemaName: string;
  roomName: string;
  startsAt: string;
  customerName: string;
  customerEmail: string;
  paymentStatus: PaymentStatus;
  totalTickets: number;
  totalAmount: number;
  items: PurchaseTicketItemResponse[];
  createdAt: string;
}

export interface PurchaseTicketItemResponse {
  ticketType: TicketType;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
}
