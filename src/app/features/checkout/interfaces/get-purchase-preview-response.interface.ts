import { TicketType } from '@features/checkout/enums/ticket-type.enum';

export interface GetPurchasePreviewResponse {
  movieSessionId: string;
  movieTitle: string;
  cinemaName: string;
  roomName: string;
  startsAt: string;
  ticketType: TicketType;
  quantity: number;
  totalAmount: number;
}
