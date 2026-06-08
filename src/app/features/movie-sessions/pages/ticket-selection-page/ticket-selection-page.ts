import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CheckoutService } from '@app/services/checkout.service';
import { TicketType } from '@features/checkout/enums/ticket-type.enum';
import { GetTicketPreviewResponse } from '@features/checkout/interfaces/get-ticket-preview-response.interface';
import { ErrorMessage } from '@shared/components/error-message/error-message';
import { Loading } from '@shared/components/loading/loading';
import { MoviePoster, MoviePosterConfig } from '@shared/components/movie-poster/movie-poster';
import { PrimaryButton } from '@shared/components/primary-button/primary-button';
import { SuccessResponse } from '@shared/interfaces/api/success-response.interface';
import { CurrencyFormatter } from '@shared/utils/currency-formatter';
import { DateTimeFormatter } from '@shared/utils/date-time.formatter';
import { catchError, EMPTY, map, Observable, switchMap } from 'rxjs';

interface TicketOptionView {
  type: TicketType;
  title: string;
  description: string;
  unitPrice: number;
  formattedPrice: string;
}

@Component({
  selector: 'app-ticket-selection-page',
  imports: [PrimaryButton, ErrorMessage, Loading, MoviePoster],
  templateUrl: './ticket-selection-page.html',
  styleUrl: './ticket-selection-page.scss',
})
export class TicketSelectionPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly checkoutService = inject(CheckoutService);
  private readonly destroyRef = inject(DestroyRef);

  public readonly ticketPurchasePreview = signal<GetTicketPreviewResponse | null>(null);
  public readonly selectedTicketType = signal<TicketType | null>(null);
  public readonly isLoading = signal(true);
  public readonly loadError = signal<string | null>(null);

  public readonly moviePosterConfig = computed<MoviePosterConfig>(() => ({
    posterUrl: this.ticketPurchasePreview()?.posterUrl ?? null,
    iconWidth: 22,
    iconHeight: 22,
  }));

  public readonly ticketOptions = computed<TicketOptionView[]>(() => {
    const preview = this.ticketPurchasePreview();

    if (preview === null) {
      return [];
    }

    return preview.ticketOptions.map((ticketOption) => ({
      type: ticketOption.type,
      title: this.getTicketTitle(ticketOption.type),
      description: this.getTicketDescription(ticketOption.type),
      unitPrice: ticketOption.unitPrice,
      formattedPrice: CurrencyFormatter.formatBRL(ticketOption.unitPrice),
    }));
  });

  public readonly selectedTicketOption = computed<TicketOptionView | null>(() => {
    const selectedTicketType = this.selectedTicketType();

    if (selectedTicketType === null) {
      return null;
    }

    return (
      this.ticketOptions().find((ticketOption) => ticketOption.type === selectedTicketType) ?? null
    );
  });

  public readonly formattedTotal = computed<string>(() => {
    const selectedTicketOption = this.selectedTicketOption();

    if (selectedTicketOption === null) {
      return CurrencyFormatter.formatBRL(0);
    }

    return selectedTicketOption.formattedPrice;
  });

  public ngOnInit(): void {
    this.watchSessionId();
  }

  public selectTicketType(ticketType: TicketType): void {
    this.selectedTicketType.set(ticketType);
  }

  public formatSessionDate(startsAt: string): string {
    return DateTimeFormatter.formatDayMonthWithWeekday(startsAt);
  }

  public formatSessionTime(startsAt: string): string {
    return DateTimeFormatter.formatTime(startsAt);
  }

  public goToCheckoutReview(sessionId: string): void {
    const ticketType = this.selectedTicketType();

    if (ticketType === null) {
      return;
    }

    void this.router.navigate(['/checkout/review'], {
      queryParams: {
        sessionId,
        ticketType,
      },
    });
  }

  private watchSessionId(): void {
    this.route.paramMap
      .pipe(
        map((paramMap) => this.getSessionId(paramMap)),
        switchMap((sessionId) => this.loadPreview(sessionId)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.setPreview(response.data);
        },
      });
  }

  private getSessionId(paramMap: ParamMap): string | null {
    const sessionId = paramMap.get('sessionId');

    if (sessionId === null) {
      return null;
    }

    const normalizedSessionId = sessionId.trim();

    if (normalizedSessionId.length === 0) {
      return null;
    }

    return normalizedSessionId;
  }

  private loadPreview(
    sessionId: string | null,
  ): Observable<SuccessResponse<GetTicketPreviewResponse>> {
    if (sessionId === null) {
      this.setMissingSessionId();

      return EMPTY;
    }

    this.setLoading();

    return this.checkoutService.getTicketPurchasePreview(sessionId).pipe(
      catchError((error: unknown) => {
        this.setLoadError(error);

        return EMPTY;
      }),
    );
  }

  private setLoading(): void {
    this.ticketPurchasePreview.set(null);
    this.selectedTicketType.set(null);
    this.isLoading.set(true);
    this.loadError.set(null);
  }

  private setPreview(ticketPurchasePreview: GetTicketPreviewResponse | null): void {
    if (ticketPurchasePreview === null) {
      this.setEmptyPreview();

      return;
    }

    this.ticketPurchasePreview.set(ticketPurchasePreview);
    this.selectedTicketType.set(ticketPurchasePreview.ticketOptions.at(0)?.type ?? null);
    this.isLoading.set(false);
    this.loadError.set(null);
  }

  private getTicketTitle(ticketType: TicketType): string {
    const titles: Record<TicketType, string> = {
      [TicketType.FullPrice]: 'Inteira',
      [TicketType.HalfPrice]: 'Meia entrada',
    };

    return titles[ticketType] ?? ticketType;
  }

  private getTicketDescription(ticketType: TicketType): string {
    const descriptions: Record<TicketType, string> = {
      [TicketType.FullPrice]: 'Ingresso padrão adulto',
      [TicketType.HalfPrice]: 'Estudantes, idosos e professores',
    };

    return descriptions[ticketType] ?? 'Ingresso disponível para esta sessão';
  }

  private setMissingSessionId(): void {
    this.ticketPurchasePreview.set(null);
    this.selectedTicketType.set(null);
    this.isLoading.set(false);
    this.loadError.set('Sessão não encontrada na URL.');

    console.error('sessionId não encontrado na URL.');
  }

  private setEmptyPreview(): void {
    this.ticketPurchasePreview.set(null);
    this.selectedTicketType.set(null);
    this.isLoading.set(false);
    this.loadError.set('Prévia da compra não encontrada.');
  }

  private setLoadError(error: unknown): void {
    this.ticketPurchasePreview.set(null);
    this.selectedTicketType.set(null);
    this.isLoading.set(false);
    this.loadError.set('Não foi possível carregar a prévia da compra.');

    console.error('Erro ao carregar prévia da compra:', error);
  }
}
