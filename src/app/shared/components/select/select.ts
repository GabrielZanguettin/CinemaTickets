import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  forwardRef,
  HostListener,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

type SelectValue = string | number | boolean | null;

interface SelectOption {
  label: string;
  value: SelectValue;
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './select.html',
  styleUrl: './select.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Select),
      multi: true,
    },
  ],
})
export class Select implements ControlValueAccessor {
  public readonly options = input<SelectOption[]>([]);
  public readonly placeholder = input('Selecione uma opção');
  public readonly invalid = input(false, { transform: booleanAttribute });

  public readonly isOpen = signal(false);
  public readonly isDisabled = signal(false);
  public readonly value = signal<SelectValue>(null);

  public readonly selectedOption = computed(() => {
    return this.options().find((option) => option.value === this.value()) ?? null;
  });

  private touched = false;

  private onChange: (value: SelectValue) => void = () => { };
  private onTouched: () => void = () => { };

  constructor(private readonly elementRef: ElementRef<HTMLElement>) { }

  @HostListener('document:click', ['$event'])
  public clickOutside(event: Event): void {
    const target = event.target as Node;

    if (!this.elementRef.nativeElement.contains(target)) {
      this.close();
    }
  }

  public toggle(): void {
    if (this.isDisabled()) return;

    this.isOpen.update((isOpen) => !isOpen);

    if (!this.isOpen()) {
      this.markAsTouched();
    }
  }

  public close(): void {
    if (!this.isOpen()) return;

    this.isOpen.set(false);
    this.markAsTouched();
  }

  public selectOption(option: SelectOption, event: Event): void {
    event.stopPropagation();

    if (this.isDisabled()) return;

    this.value.set(option.value);
    this.onChange(option.value);
    this.close();
  }

  public writeValue(value: SelectValue): void {
    this.value.set(value);
  }

  public registerOnChange(fn: (value: SelectValue) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);

    if (isDisabled) {
      this.isOpen.set(false);
    }
  }

  private markAsTouched(): void {
    if (this.touched) return;

    this.touched = true;
    this.onTouched();
  }
}