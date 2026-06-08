import { TicketType } from '@features/checkout/enums/ticket-type.enum';

export interface GetPurchasePreviewDto {
  ticketType: TicketType;
  quantity: number;
}
