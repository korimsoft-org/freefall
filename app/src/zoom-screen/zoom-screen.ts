import './zoom-screen.css';
import { moveFocus, moveFocusOnArrowKeys } from '../game-control/game-control';

export const ZOOM_SCREEN_MS = 300;
export const ZOOM_SCREEN_CLASS = 'zoom-screen';

const ZOOMING_IN_CLASS = 'zooming-in';
const ZOOMING_OUT_CLASS = 'zooming-out';

export class ZoomScreen {
    private readonly screen: HTMLElement;
    private origin?: HTMLElement;
    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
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
    };

    constructor(screen: HTMLElement) {
        this.screen = screen;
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
        document.addEventListener('keydown', this.onKeyDown);
    }

    close(): void {
        document.removeEventListener('keydown', this.onKeyDown);
        this.screen.classList.replace(ZOOMING_IN_CLASS, ZOOMING_OUT_CLASS);
        window.setTimeout(() => {
            this.screen.hidden = true;
            this.screen.classList.remove(ZOOMING_OUT_CLASS);
            this.origin?.focus();
        }, ZOOM_SCREEN_MS);
    }
}
