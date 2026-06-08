import { Injectable, OnDestroy, signal } from '@angular/core';
import {
    ShowToastOptions,
    ToastData,
} from '@shared/components/toast/types/toast.types';

@Injectable({
    providedIn: 'root',
})
export class ToastService implements OnDestroy {
    private readonly currentToasts = signal<ToastData[]>([]);
    private readonly leaveDurationInMs = 250;
    private readonly defaultDurationInMs = 4000;
    private readonly maxVisibleToasts = 5;

    private nextToastId = 0;

    private readonly closeTimeouts = new Map<
        number,
        ReturnType<typeof setTimeout>
    >();

    private readonly removeTimeouts = new Map<
        number,
        ReturnType<typeof setTimeout>
    >();

    public readonly toasts = this.currentToasts.asReadonly();

    public ngOnDestroy(): void {
        this.clearAllTimeouts();
    }

    public success(message: string, title?: string): void {
        this.show({
            message,
            title,
            variant: 'success',
        });
    }

    public error(message: string, title?: string): void {
        this.show({
            message,
            title,
            variant: 'error',
            durationInMs: 5000,
        });
    }

    public show(options: ShowToastOptions): void {
        const toast = this.buildToast(options);
        const currentToasts = this.currentToasts();
        const overflowCount = Math.max(
            currentToasts.length - this.maxVisibleToasts + 1,
            0,
        );

        currentToasts.slice(0, overflowCount).forEach(({ id }) => {
            this.clearTimeouts(id);
        });

        this.currentToasts.set([...currentToasts.slice(overflowCount), toast]);
        this.scheduleToastClose(toast);
    }

    public close(id: number): void {
        const toast = this.currentToasts().find(
            (currentToast) => currentToast.id === id,
        );

        if (toast === undefined || toast.leaving) {
            return;
        }

        this.clearCloseTimeout(id);
        this.markToastAsLeaving(id);
        this.scheduleToastRemove(id);
    }

    private buildToast(options: ShowToastOptions): ToastData {
        return {
            id: this.nextToastId++,
            message: options.message,
            title: options.title,
            variant: options.variant ?? 'success',
            dismissible: options.dismissible ?? true,
            durationInMs: this.resolveDuration(options.durationInMs),
            leaving: false,
        };
    }

    private resolveDuration(durationInMs?: number | null): number | null {
        if (durationInMs === undefined) {
            return this.defaultDurationInMs;
        }

        return durationInMs;
    }

    private scheduleToastClose(toast: ToastData): void {
        if (toast.durationInMs === null) {
            return;
        }

        const timeout = setTimeout(() => {
            this.close(toast.id);
        }, toast.durationInMs);

        this.closeTimeouts.set(toast.id, timeout);
    }

    private markToastAsLeaving(id: number): void {
        this.currentToasts.update((toasts) =>
            toasts.map((toast) =>
                toast.id === id
                    ? {
                        ...toast,
                        leaving: true,
                    }
                    : toast,
            ),
        );
    }

    private scheduleToastRemove(id: number): void {
        const timeout = setTimeout(() => {
            this.removeToast(id);
        }, this.leaveDurationInMs);

        this.removeTimeouts.set(id, timeout);
    }

    private removeToast(id: number): void {
        this.clearTimeouts(id);

        this.currentToasts.update((toasts) =>
            toasts.filter((toast) => toast.id !== id),
        );
    }

    private clearTimeouts(id: number): void {
        this.clearCloseTimeout(id);
        this.clearRemoveTimeout(id);
    }

    private clearCloseTimeout(id: number): void {
        const closeTimeout = this.closeTimeouts.get(id);

        if (closeTimeout === undefined) {
            return;
        }

        clearTimeout(closeTimeout);
        this.closeTimeouts.delete(id);
    }

    private clearRemoveTimeout(id: number): void {
        const removeTimeout = this.removeTimeouts.get(id);

        if (removeTimeout === undefined) {
            return;
        }

        clearTimeout(removeTimeout);
        this.removeTimeouts.delete(id);
    }

    private clearAllTimeouts(): void {
        this.closeTimeouts.forEach((timeout) => {
            clearTimeout(timeout);
        });

        this.removeTimeouts.forEach((timeout) => {
            clearTimeout(timeout);
        });

        this.closeTimeouts.clear();
        this.removeTimeouts.clear();
    }
}