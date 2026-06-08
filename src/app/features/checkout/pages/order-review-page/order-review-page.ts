import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CheckoutService } from '@app/services/checkout.service';
import { TrimOnBlurDirective } from '@app/shared/forms/directives/trim-on-blur.directive';
import {
  ReactiveFormValidators,
  ReactiveFormHandler,
} from '@app/shared/forms/reactive-form.handler';
import { TicketType } from '@features/checkout/enums/ticket-type.enum';
import { GetPurchasePreviewDto } from '@features/checkout/interfaces/get-purchase-preview-dto.interface';
import { GetPurchasePreviewResponse } from '@features/checkout/interfaces/get-purchase-preview-response.interface';
import { PurchaseTicketDto } from '@features/checkout/interfaces/purchase-ticket-dto.interface';
import { ErrorMessage } from '@shared/components/error-message/error-message';
import { Loading } from '@shared/components/loading/loading';
import { PrimaryButton } from '@shared/components/primary-button/primary-button';
import { SuccessResponse } from '@shared/interfaces/api/success-response.interface';
import { ToastService } from '@shared/services/toast.service';
import { CurrencyFormatter } from '@shared/utils/currency-formatter';
import { DateTimeFormatter } from '@shared/utils/date-time.formatter';
import { catchError, EMPTY, finalize, map, Observable, switchMap } from 'rxjs';

type OrderReviewFormKeys = 'customerFullName' | 'customerEmail';

interface PurchasePreviewRouteData {
  sessionId: string;
  dto: GetPurchasePreviewDto;
}

@Component({
  selector: 'app-order-review-page',
  imports: [ReactiveFormsModule, TrimOnBlurDirective, PrimaryButton, ErrorMessage, Loading],
  templateUrl: './order-review-page.html',
  styleUrl: './order-review-page.scss',
})
export class OrderReviewPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly checkoutService = inject(CheckoutService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastService = inject(ToastService);

  public readonly purchasePreview = signal<GetPurchasePreviewResponse | null>(null);

  public readonly orderReviewForm: FormGroup = this.fb.group({
    customerFullName: ['', [Validators.required, ReactiveFormValidators.noWhitespace()]],
    customerEmail: [
      '',
      [Validators.required, Validators.email, ReactiveFormValidators.noWhitespace()],
    ],
  });

  public readonly formHandler = new ReactiveFormHandler<OrderReviewFormKeys>(this.orderReviewForm);

  public readonly isLoading = signal(true);
  public readonly isSubmitting = signal(false);
  public readonly loadError = signal<string | null>(null);

  public readonly ticketTypeTitle = computed<string>(() => {
    const preview = this.purchasePreview();

    if (preview === null) {
      return '';
    }

    return this.getTicketTypeTitle(preview.ticketType);
  });

  public readonly formattedTotal = computed<string>(() => {
    const preview = this.purchasePreview();

    if (preview === null) {
      return CurrencyFormatter.formatBRL(0);
    }

    return CurrencyFormatter.formatBRL(preview.totalAmount);
  });

  public ngOnInit(): void {
    this.watchQueryParams();
  }

  public formatSessionDate(startsAt: string): string {
    return DateTimeFormatter.formatDayMonthWithWeekday(startsAt);
  }

  public formatSessionTime(startsAt: string): string {
    return DateTimeFormatter.formatTime(startsAt);
  }

  public onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (!this.formHandler.isValidAfterSubmit()) {
      return;
    }

    const preview = this.purchasePreview();

    if (preview === null) {
      this.toastService.error('Não foi possível encontrar os dados da compra.');

      return;
    }

    const formValue = this.orderReviewForm.getRawValue();

    const dto: PurchaseTicketDto = {
      movieSessionId: preview.movieSessionId,
      ticketType: preview.ticketType,
      quantity: preview.quantity,
      customerName: formValue.customerFullName,
      customerEmail: formValue.customerEmail,
    };

    this.isSubmitting.set(true);

    this.checkoutService
      .purchaseTicket(dto)
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.toastService.success('Compra realizada com sucesso.');
          void this.router.navigate(['/']);
        },
        error: (error: unknown) => {
          this.toastService.error('Não foi possível confirmar a compra.');

          console.error('Erro ao confirmar compra:', error);
        },
      });
  }

  private watchQueryParams(): void {
    this.route.queryParamMap
      .pipe(
        map((queryParamMap) => this.toRouteData(queryParamMap)),
        switchMap((routeData) => this.loadPreview(routeData)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.setPreview(response.data);
        },
      });
  }

  private toRouteData(queryParamMap: ParamMap): PurchasePreviewRouteData | null {
    const sessionId = this.getSessionId(queryParamMap);
    const ticketType = this.getTicketType(queryParamMap);
    const quantity = this.getQuantity(queryParamMap);

    if (sessionId === null || ticketType === null || quantity === null) {
      return null;
    }

    return {
      sessionId,
      dto: {
        ticketType,
        quantity,
      },
    };
  }

  private getSessionId(queryParamMap: ParamMap): string | null {
    const sessionId = queryParamMap.get('sessionId');

    if (sessionId === null) {
      return null;
    }

    const normalizedSessionId = sessionId.trim();

    if (normalizedSessionId.length === 0) {
      return null;
    }

    return normalizedSessionId;
  }

  private getTicketType(queryParamMap: ParamMap): TicketType | null {
    const ticketType = queryParamMap.get('ticketType');

    if (ticketType === null) {
      return null;
    }

    if (!Object.values(TicketType).includes(ticketType as TicketType)) {
      return null;
    }

    return ticketType as TicketType;
  }

  private getQuantity(queryParamMap: ParamMap): number | null {
    const quantity = queryParamMap.get('quantity') ?? '1';
    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return null;
    }

    return parsedQuantity;
  }

  private loadPreview(
    routeData: PurchasePreviewRouteData | null,
  ): Observable<SuccessResponse<GetPurchasePreviewResponse>> {
    if (routeData === null) {
      this.setInvalidRoute();

      return EMPTY;
    }

    this.setLoading();

    return this.checkoutService.getPurchasePreview(routeData.sessionId, routeData.dto).pipe(
      catchError((error: unknown) => {
        this.setLoadError(error);

        return EMPTY;
      }),
    );
  }

  private setLoading(): void {
    this.purchasePreview.set(null);
    this.isLoading.set(true);
    this.loadError.set(null);
  }

  private setPreview(purchasePreview: GetPurchasePreviewResponse | null): void {
    if (purchasePreview === null) {
      this.setEmptyPreview();

      return;
    }

    this.purchasePreview.set(purchasePreview);
    this.isLoading.set(false);
    this.loadError.set(null);
  }

  private setInvalidRoute(): void {
    this.purchasePreview.set(null);
    this.isLoading.set(false);
    this.loadError.set('Dados da compra não encontrados na URL.');

    console.error('Dados da compra não encontrados na URL.');
  }

  private setEmptyPreview(): void {
    this.purchasePreview.set(null);
    this.isLoading.set(false);
    this.loadError.set('Prévia da compra não encontrada.');
  }

  private setLoadError(error: unknown): void {
    this.purchasePreview.set(null);
    this.isLoading.set(false);
    this.loadError.set('Não foi possível carregar a prévia da compra.');

    console.error('Erro ao carregar prévia da compra:', error);
  }

  private getTicketTypeTitle(ticketType: TicketType): string {
    const titles: Record<TicketType, string> = {
      [TicketType.FullPrice]: 'Inteira',
      [TicketType.HalfPrice]: 'Meia entrada',
    };

    return titles[ticketType] ?? ticketType;
  }
}