import { TicketType } from '@features/checkout/enums/ticket-type.enum';

export interface TicketOptionResponse {
  type: TicketType;
  unitPrice: number;
}

export interface GetTicketPreviewResponse {
  movieSessionId: string;
  movieId: string;
  cinemaId: string;
  roomId: string;
  movieTitle: string;
  posterUrl: string | null;
  cinemaName: string;
  roomName: string;
  startsAt: string;
  availableSeats: number;
  ticketOptions: TicketOptionResponse[];
}
