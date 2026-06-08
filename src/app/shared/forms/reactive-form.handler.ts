import {
    AbstractControl,
    FormGroup,
    ValidationErrors,
    ValidatorFn,
} from '@angular/forms';

export class ReactiveFormValidators {
    public static noWhitespace(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value;

            if (value === null || value === undefined || value === '') {
                return null;
            }

            const isWhitespace = value.toString().trim().length === 0;

            return isWhitespace ? { whitespace: true } : null;
        };
    }
}

export class ReactiveFormHandler<TControlName extends string> {
    public hasTriedSubmit = false;

    constructor(private readonly form: FormGroup) {
        if (!(form instanceof FormGroup)) {
            throw new Error(
                'ReactiveFormHandler só aceita FormGroup do Angular Reactive Forms.',
            );
        }
    }

    public getCtrl(name: TControlName): AbstractControl | null {
        return this.form.get(name);
    }

    public isInvalid(name: TControlName): boolean {
        const ctrl = this.getCtrl(name);

        if (!ctrl?.invalid) {
            return false;
        }

        return this.hasTriedSubmit || ctrl.touched;
    }

    public showRequiredError(name: TControlName): boolean {
        const ctrl = this.getCtrl(name);

        if (!ctrl?.hasError('required') && !ctrl?.hasError('whitespace')) {
            return false;
        }

        return this.hasTriedSubmit || ctrl.touched;
    }

    public showError(name: TControlName, errorName: string): boolean {
        const ctrl = this.getCtrl(name);

        if (!ctrl?.hasError(errorName)) {
            return false;
        }

        return this.hasTriedSubmit || ctrl.touched;
    }

    public markAsSubmitted(): void {
        this.hasTriedSubmit = true;
    }

    public markAllAsTouched(): void {
        this.form.markAllAsTouched();
    }

    public isValidAfterSubmit(): boolean {
        this.markAsSubmitted();

        if (this.form.valid) {
            return true;
        }

        this.markAllAsTouched();
        return false;
    }
}