import { Component, inject } from '@angular/core';
import { ToastService } from '@shared/services/toast.service';
import { ToastMessage } from './toast-message/toast-message';

@Component({
    selector: 'app-toast',
    imports: [ToastMessage],
    templateUrl: './toast.html',
    styleUrl: './toast.scss',
})
export class Toast {
    private readonly toastService = inject(ToastService);

    public readonly toasts = this.toastService.toasts;

    public close(id: number): void {
        this.toastService.close(id);
    }
}
