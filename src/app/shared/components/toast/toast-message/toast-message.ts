import { Component, input, output } from '@angular/core';
import { ToastVariant } from '../types/toast.types';

interface ToastVariantConfig {
  label: string;
  icon: 'check' | 'error';
}

const TOAST_VARIANT_CONFIG: Record<ToastVariant, ToastVariantConfig> = {
  success: {
    label: 'Sucesso',
    icon: 'check',
  },
  error: {
    label: 'Erro',
    icon: 'error',
  },
};

@Component({
  selector: 'app-toast-message',
  templateUrl: './toast-message.html',
  styleUrl: './toast-message.scss',
})
export class ToastMessage {
  public readonly message = input('');
  public readonly title = input('');
  public readonly variant = input<ToastVariant>('success');
  public readonly dismissible = input(true);
  public readonly leaving = input(false);

  public readonly closed = output<void>();

  public get config(): ToastVariantConfig {
    return TOAST_VARIANT_CONFIG[this.variant()];
  }

  public get toastClass(): string {
    const classes = [`toast`, `toast-${this.variant()}`];

    if (this.leaving()) {
      classes.push('toast-leave');
    }

    return classes.join(' ');
  }

  public get toastTitle(): string {
    return this.title() || this.config.label;
  }

  public close(): void {
    this.closed.emit();
  }
}