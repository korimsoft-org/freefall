import { defineOnce } from './custom-element';

export const WELCOME_DONE_EVENT = 'done';

const ROLL_MS = 1500;
const HOLD_MS = 500;
const FADE_MS = 800;
export const WELCOME_FADE_START_MS = ROLL_MS + HOLD_MS;
export const WELCOME_TOTAL_MS = WELCOME_FADE_START_MS + FADE_MS;

const LOGO_PIXELS_WIDE = 186;
const LOGO_SHARE_OF_SCREEN = 0.8;
const MAX_SCREEN_PIXELS_PER_LOGO_PIXEL = 4;

const ROLLING_CLASS = 'rolling';
const FADING_CLASS = 'fading';

// Device pixels per logo pixel: a whole number, so every step of the pixel logo is drawn equally wide.
export function welcomeLogoScale(screenWidth: number, devicePixelRatio: number): number {
    const fitting = Math.floor(screenWidth * devicePixelRatio * LOGO_SHARE_OF_SCREEN / LOGO_PIXELS_WIDE);
    const largest = Math.floor(MAX_SCREEN_PIXELS_PER_LOGO_PIXEL * devicePixelRatio);
    return Math.max(1, Math.min(fitting, largest));
}

class GameWelcomeElement extends HTMLElement {
    private played = false;

    play(): void {
        // Moving the element connects it again; the welcome is shown only once.
        if (this.played) {
            return;
        }
        this.played = true;

        const logo = this.querySelector<HTMLElement>('.welcome-logo');
        if (logo) {
            const scale = welcomeLogoScale(window.innerWidth, window.devicePixelRatio);
            logo.style.width = `${LOGO_PIXELS_WIDE * scale / window.devicePixelRatio}px`;
            logo.style.animationDuration = `${ROLL_MS}ms`;
        }
        this.style.animationDuration = `${FADE_MS}ms`;
        this.classList.add(ROLLING_CLASS);

        window.setTimeout(() => this.classList.add(FADING_CLASS), WELCOME_FADE_START_MS);
        window.setTimeout(() => {
            this.hidden = true;
            this.dispatchEvent(new CustomEvent(WELCOME_DONE_EVENT));
        }, WELCOME_TOTAL_MS);
    }
}

export const GameWelcome = defineOnce('game-welcome', GameWelcomeElement);
export type GameWelcome = GameWelcomeElement;
