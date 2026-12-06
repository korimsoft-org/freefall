import './zoom-screen.css';
import { moveFocus, moveFocusOnArrowKeys } from '../game-control/game-control';

export const ZOOM_SCREEN_MS = 300;
export const ZOOM_SCREEN_CLASS = 'zoom-screen';

const ZOOMING_IN_CLASS = 'zooming-in';
const ZOOMING_OUT_CLASS = 'zooming-out';

// A screen can open over another (Licenses over About), and only the top one may answer the keys.
let openScreens: ZoomScreen[] = [];

function onKeyDown(event: KeyboardEvent): void {
    openScreens.at(-1)?.onKey(event);
}

function forget(screen: ZoomScreen): void {
    openScreens = openScreens.filter((open: ZoomScreen) => open !== screen);
    if (openScreens.length === 0) {
        document.removeEventListener('keydown', onKeyDown);
    }
}

export type ZoomScreenOptions = {
    closing?: () => void,
};

export class ZoomScreen {
    private readonly screen: HTMLElement;
    private readonly closing?: () => void;
    private origin?: HTMLElement;

    constructor(screen: HTMLElement, options: ZoomScreenOptions = {}) {
        this.screen = screen;
        this.closing = options.closing;
    }

    open(origin: HTMLElement): void {
        this.origin = origin;
        this.screen.hidden = false;
        // Measured as fractions of this screen, the start stays right whatever --board-scale the board has.
        const from = origin.getBoundingClientRect();
        const to = this.screen.getBoundingClientRect();
        this.screen.style.setProperty('--zoom-from-x', `${(from.left - to.left) / to.width * 100}%`);
        this.screen.style.setProperty('--zoom-from-y', `${(from.top - to.top) / to.height * 100}%`);
        this.screen.style.setProperty('--zoom-from-scale-x', String(from.width / to.width));
        this.screen.style.setProperty('--zoom-from-scale-y', String(from.height / to.height));
        this.screen.style.animationDuration = `${ZOOM_SCREEN_MS}ms`;
        this.screen.classList.remove(ZOOMING_OUT_CLASS);
        this.screen.classList.add(ZOOMING_IN_CLASS);
        moveFocus(this.screen, 1);
        forget(this);
        openScreens.push(this);
        document.addEventListener('keydown', onKeyDown);
    }

    close(): void {
        forget(this);
        this.closing?.();
        this.screen.classList.replace(ZOOMING_IN_CLASS, ZOOMING_OUT_CLASS);
        window.setTimeout(() => {
            this.screen.hidden = true;
            this.screen.classList.remove(ZOOMING_OUT_CLASS);
            this.origin?.focus();
        }, ZOOM_SCREEN_MS);
    }

    onKey(event: KeyboardEvent): void {
        if (!this.screen.isConnected) {
            forget(this);
            onKeyDown(event);
        } else if (event.key === 'Escape') {
            // The game pauses and resumes on Escape too; it must only close this screen.
            event.stopPropagation();
            this.close();
        } else if (event.key === 'Tab') {
            // Tab would otherwise leave for the browser or the menu hidden behind the screen.
            event.preventDefault();
            moveFocus(this.screen, event.shiftKey ? -1 : 1);
        } else {
            moveFocusOnArrowKeys(event, this.screen);
        }
    }
}
