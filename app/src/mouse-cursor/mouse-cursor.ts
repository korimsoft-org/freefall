import './mouse-cursor.css';

export const CURSOR_HIDDEN_CLASS = 'cursor-hidden';
export const CURSOR_IDLE_MS = 2000;

export class MouseCursor {
    private readonly page: HTMLElement;
    private idleTimer?: number;

    constructor(page: HTMLElement) {
        this.page = page;
    }

    startAutoHide(): void {
        window.addEventListener('mousemove', this.showWhileMoving);
        this.hide();
    }

    stopAutoHide(): void {
        window.removeEventListener('mousemove', this.showWhileMoving);
        window.clearTimeout(this.idleTimer);
        this.page.classList.remove(CURSOR_HIDDEN_CLASS);
    }

    private hide(): void {
        this.page.classList.add(CURSOR_HIDDEN_CLASS);
    }

    private readonly showWhileMoving = (event: MouseEvent) => {
        // Browsers also send a mousemove when the page changes under a still mouse, as when the menu hides at Start.
        if (event.movementX === 0 && event.movementY === 0) {
            return;
        }
        this.page.classList.remove(CURSOR_HIDDEN_CLASS);
        window.clearTimeout(this.idleTimer);
        this.idleTimer = window.setTimeout(() => this.hide(), CURSOR_IDLE_MS);
    };
}
