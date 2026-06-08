import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { GetPurchasePreviewDto } from '@features/checkout/interfaces/get-purchase-preview-dto.interface';
import { GetPurchasePreviewResponse } from '@features/checkout/interfaces/get-purchase-preview-response.interface';
import { GetTicketPreviewResponse } from '@app/features/checkout/interfaces/get-ticket-preview-response.interface';
import { PurchaseTicketDto } from '@features/checkout/interfaces/purchase-ticket-dto.interface';
import { PurchaseTicketResponse } from '@features/checkout/interfaces/purchase-ticket-response.interface';
import { environment } from '@environments/environment';
import { SuccessResponse } from '@shared/interfaces/api/success-response.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CheckoutService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/api/checkout`;

  public getTicketPurchasePreview(
    movieSessionId: string,
  ): Observable<SuccessResponse<GetTicketPreviewResponse>> {
    return this.http.get<SuccessResponse<GetTicketPreviewResponse>>(
      `${this.endpoint}/sessions/${movieSessionId}/ticket-preview`,
    );
  }

  public getPurchasePreview(
    movieSessionId: string,
    dto: GetPurchasePreviewDto,
  ): Observable<SuccessResponse<GetPurchasePreviewResponse>> {
    const params = this.buildPurchasePreviewParams(dto);

    return this.http.get<SuccessResponse<GetPurchasePreviewResponse>>(
      `${this.endpoint}/sessions/${movieSessionId}/purchase-preview`,
      { params },
    );
  }

  public purchaseTicket(
    dto: PurchaseTicketDto,
  ): Observable<SuccessResponse<PurchaseTicketResponse>> {
    return this.http.post<SuccessResponse<PurchaseTicketResponse>>(
      `${this.endpoint}/purchase`,
      dto,
    );
  }

  private buildPurchasePreviewParams(dto: GetPurchasePreviewDto): HttpParams {
    return new HttpParams().set('ticketType', dto.ticketType).set('quantity', dto.quantity);
  }
}
