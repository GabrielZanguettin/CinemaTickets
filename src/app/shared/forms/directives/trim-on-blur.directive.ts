import { Directive, ElementRef, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
    selector: 'input[trimOnBlur], textarea[trimOnBlur]',
    host: {
        '(blur)': 'onBlur()',
    },
})
export class TrimOnBlurDirective {
    private readonly elementRef = inject<
        ElementRef<HTMLInputElement | HTMLTextAreaElement>
    >(ElementRef);

    private readonly ngControl = inject(NgControl, {
        optional: true,
        self: true,
    });

    protected onBlur(): void {
        const element = this.elementRef.nativeElement;
        const value = element.value;
        const trimmedValue = value.trim();

        if (value === trimmedValue) {
            return;
        }

        element.value = trimmedValue;
        this.ngControl?.control?.setValue(trimmedValue);
    }
}