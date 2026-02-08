import { Injectable, signal } from '@angular/core';

export interface Toast {
    message: string;
    type: 'success' | 'danger' | 'info';
    id: number;
    showUndo?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
    toasts = signal<Toast[]>([]);

    show(message: string, type: 'success' | 'danger' | 'info' = 'success', showUndo: boolean = false) {
        const id = Date.now();
        this.toasts.update(t => [...t, { message, type, id, showUndo }]);
        setTimeout(() => {
            this.remove(id);
        }, 3000);
    }

    remove(id: number) {
        this.toasts.update(t => t.filter(toast => toast.id !== id));
    }
}