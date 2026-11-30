import './welcome.css';
import { html, render } from 'lit-html';
import { styleMap, type StyleInfo } from 'lit-html/directives/style-map.js';
import logoUrl from '../../resources/images/logo.svg';
import { defineOnce } from '../custom-element/custom-element';

export const WELCOME_DONE_EVENT = 'done';

const ROLL_MS = 1500;
const HOLD_MS = 500;
const FADE_MS = 800;
export const WELCOME_FADE_START_MS = ROLL_MS + HOLD_MS;
export const WELCOME_TOTAL_MS = WELCOME_FADE_START_MS + FADE_MS;

const LOGO_PIXELS_WIDE = 186;

const ROLLING_CLASS = 'rolling';
const FADING_CLASS = 'fading';

// Device pixels per logo pixel: a whole number, so every step of the pixel logo is drawn equally wide,
// and as many as fit the logo within the board's width.
export function welcomeLogoScale(boardWidth: number, devicePixelRatio: number): number {
    return Math.max(1, Math.floor(boardWidth * devicePixelRatio / LOGO_PIXELS_WIDE));
}

class GameWelcomeElement extends HTMLElement {
    private played = false;
    private logoStyle: StyleInfo = {};

    connectedCallback(): void {
        this.render();
    }

    play(boardWidth: number): void {
        // Moving the element connects it again; the welcome is shown only once.
        if (this.played) {
            return;
        }
        this.played = true;

        const scale = welcomeLogoScale(boardWidth, window.devicePixelRatio);
        this.logoStyle = {
            width: `${LOGO_PIXELS_WIDE * scale / window.devicePixelRatio}px`,
            animationDuration: `${ROLL_MS}ms`,
        };
        this.render();
        this.style.animationDuration = `${FADE_MS}ms`;
        this.classList.add(ROLLING_CLASS);

        window.setTimeout(() => this.classList.add(FADING_CLASS), WELCOME_FADE_START_MS);
        window.setTimeout(() => {
            this.hidden = true;
            this.dispatchEvent(new CustomEvent(WELCOME_DONE_EVENT));
        }, WELCOME_TOTAL_MS);
    }

    private render(): void {
        render(html`<img class="welcome-logo" src=${logoUrl} alt="Freefall" style=${styleMap(this.logoStyle)}>`, this);
    }
}

export const GameWelcome = defineOnce('game-welcome', GameWelcomeElement);
export type GameWelcome = GameWelcomeElement;
