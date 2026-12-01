import './welcome.css';
import { html, render } from 'lit-html';
import { styleMap, type StyleInfo } from 'lit-html/directives/style-map.js';
import logoUrl from '../../resources/images/logo.svg';
import { defineOnce } from '../custom-element/custom-element';

export const WELCOME_DONE_EVENT = 'done';
export const WELCOME_SKIPPED_EVENT = 'skipped';

const DROP_MS = 1000;
const HOLD_MS = 500;
const POP_MS = 250;
const FALL_MS = 600;
const GONE_MS = 200;
export const WELCOME_POP_START_MS = DROP_MS;
export const WELCOME_FALL_START_MS = DROP_MS + HOLD_MS;
export const WELCOME_TOTAL_MS = WELCOME_FALL_START_MS + FALL_MS + GONE_MS;

const LOGO_PIXELS_WIDE = 186;
const POP_SCALE = 1.12;

const DROPPING_CLASS = 'dropping';
const POPPING_CLASS = 'popping';
const FALLING_CLASS = 'falling';
const SKIP_KEYS = [' ', 'Escape'];

// Device pixels per logo pixel: a whole number, so every step of the pixel logo is drawn equally wide,
// and as many as fit the popped logo within the board's width, so the pop never reaches the frame.
export function welcomeLogoScale(boardWidth: number, devicePixelRatio: number): number {
    return Math.max(1, Math.floor(boardWidth * devicePixelRatio / (LOGO_PIXELS_WIDE * POP_SCALE)));
}

class GameWelcomeElement extends HTMLElement {
    private played = false;
    private timers: number[] = [];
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
        // A share of the board, which --board-scale scales, so the logo keeps whole device pixels on the screen.
        const logoWidth = LOGO_PIXELS_WIDE * scale / window.devicePixelRatio;
        this.logoStyle = { width: `${logoWidth / boardWidth * 100}%`, '--welcome-pop-scale': String(POP_SCALE) };
        this.render();
        this.setLogoAnimation(DROPPING_CLASS, DROP_MS);
        document.addEventListener('keydown', this.onKeyDown);
        document.addEventListener('pointerdown', this.onPointerDown);

        this.timers = [
            window.setTimeout(() => this.setLogoAnimation(POPPING_CLASS, POP_MS), WELCOME_POP_START_MS),
            window.setTimeout(() => this.setLogoAnimation(FALLING_CLASS, FALL_MS), WELCOME_FALL_START_MS),
            window.setTimeout(() => this.finish(WELCOME_DONE_EVENT), WELCOME_TOTAL_MS),
        ];
    }

    private setLogoAnimation(className: string, durationMs: number): void {
        this.logoStyle = { ...this.logoStyle, animationDuration: `${durationMs}ms` };
        this.render();
        this.classList.remove(DROPPING_CLASS, POPPING_CLASS, FALLING_CLASS);
        this.classList.add(className);
    }

    private finish(eventName: string): void {
        this.timers.forEach(timer => window.clearTimeout(timer));
        document.removeEventListener('keydown', this.onKeyDown);
        document.removeEventListener('pointerdown', this.onPointerDown);
        this.hidden = true;
        this.dispatchEvent(new CustomEvent(eventName));
    }

    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (SKIP_KEYS.includes(event.key)) {
            event.preventDefault();
            this.finish(WELCOME_SKIPPED_EVENT);
        }
    };

    private readonly onPointerDown = () => {
        this.finish(WELCOME_SKIPPED_EVENT);
    };

    private render(): void {
        render(html`<img class="welcome-logo" src=${logoUrl} alt="Freefall" style=${styleMap(this.logoStyle)}>`, this);
    }
}

export const GameWelcome = defineOnce('game-welcome', GameWelcomeElement);
export type GameWelcome = GameWelcomeElement;
