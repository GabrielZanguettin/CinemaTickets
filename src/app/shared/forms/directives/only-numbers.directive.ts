import { booleanAttribute, Directive, ElementRef, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
    selector: 'input[onlyNumbers]',
    host: {
        '(input)': 'onInput()',
    },
})
export class OnlyNumbersDirective {
    public readonly removeLeadingZeros = input(false, {
        transform: booleanAttribute,
    });

    private readonly elementRef = inject<ElementRef<HTMLInputElement>>(ElementRef);

    private readonly ngControl = inject(NgControl, {
        optional: true,
        self: true,
    });

    protected onInput(): void {
        const element = this.elementRef.nativeElement;
        const value = element.value;
        const sanitizedValue = this.sanitizeValue(value);

        if (value === sanitizedValue) {
            return;
        }

        element.value = sanitizedValue;

        this.ngControl?.control?.setValue(sanitizedValue, {
            emitEvent: false,
        });
    }

    private sanitizeValue(value: string): string {
        const numbersOnly = value.replace(/\D/g, '');

        if (!this.removeLeadingZeros()) {
            return numbersOnly;
        }

        return numbersOnly.replace(/^0+/, '');
    }
}