import { TicketType } from '@features/checkout/enums/ticket-type.enum';

export interface PurchaseTicketDto {
  movieSessionId: string;
  ticketType: TicketType;
  quantity: number;
  customerName: string;
  customerEmail: string;
}
