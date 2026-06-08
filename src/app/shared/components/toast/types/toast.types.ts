export type ToastVariant = 'success' | 'error';

export interface ToastData {
    id: number;
    message: string;
    title?: string;
    variant: ToastVariant;
    dismissible: boolean;
    durationInMs: number | null;
    leaving: boolean;
}

export interface ShowToastOptions {
    message: string;
    title?: string;
    variant?: ToastVariant;
    dismissible?: boolean;
    durationInMs?: number | null;
}
