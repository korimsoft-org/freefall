import './controls.css';
import { html, render } from 'lit-html';
import { defineOnce } from '../custom-element/custom-element';

export const CONTROLS_STEER_EVENT = 'steer';
export const CONTROLS_PAUSE_EVENT = 'pause';

export const SteerDirection = {
    left: 'left',
    right: 'right',
    none: 'none',
} as const;

export type SteerDirection = typeof SteerDirection[keyof typeof SteerDirection];

type Held = {
    pointerId: number,
    direction: SteerDirection,
};

class GameControlsElement extends HTMLElement {
    private directionButtonsHeld: Held[] = [];
    private pauseShown = false;

    connectedCallback(): void {
        this.render();
    }

    showPause(): void {
        this.pauseShown = true;
        this.render();
    }

    hidePause(): void {
        this.pauseShown = false;
        this.render();
    }

    private render(): void {
        render(html`
            <button class="touch-control left" aria-label="Left"
                @pointerdown=${(event: PointerEvent) => this.press(event, SteerDirection.left)}
                @pointerup=${this.lift} @pointercancel=${this.lift} @contextmenu=${this.keepContextMenuClosed}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="16,5 5,12 16,19"/></svg>
            </button>
            <button class="touch-control pause" aria-label="Pause" ?hidden=${!this.pauseShown}
                @click=${this.onPause} @contextmenu=${this.keepContextMenuClosed}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="6" width="3" height="12"/><rect x="14" y="6" width="3" height="12"/></svg>
            </button>
            <button class="touch-control right" aria-label="Right"
                @pointerdown=${(event: PointerEvent) => this.press(event, SteerDirection.right)}
                @pointerup=${this.lift} @pointercancel=${this.lift} @contextmenu=${this.keepContextMenuClosed}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="8,5 19,12 8,19"/></svg>
            </button>`, this);
    }

    private press(event: PointerEvent, direction: SteerDirection): void {
        event.preventDefault();
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        this.directionButtonsHeld = [
            ...this.directionButtonsHeld.filter(h => h.pointerId !== event.pointerId),
            { pointerId: event.pointerId, direction },
        ];
        this.steer();
    }

    private readonly lift = (event: PointerEvent) => {
        const before = this.directionButtonsHeld.length;
        this.directionButtonsHeld = this.directionButtonsHeld.filter(h => h.pointerId !== event.pointerId);
        if (this.directionButtonsHeld.length !== before) {
            this.steer();
        }
    };

    private readonly onPause = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(CONTROLS_PAUSE_EVENT));
    };

    private readonly keepContextMenuClosed = (event: Event) => event.preventDefault();

    private steer(): void {
        const direction = this.directionButtonsHeld.at(-1)?.direction ?? SteerDirection.none;
        this.dispatchEvent(new CustomEvent<SteerDirection>(CONTROLS_STEER_EVENT, { detail: direction }));
    }
}

export const GameControls = defineOnce('game-controls', GameControlsElement);
export type GameControls = GameControlsElement;
