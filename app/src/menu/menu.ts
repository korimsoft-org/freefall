import './menu.css';
import { html, render } from 'lit-html';
import { createRef, ref } from 'lit-html/directives/ref.js';
import { defineOnce } from '../custom-element/custom-element';
import { GAME_SCREEN_CLASS, moveFocusOnArrowKeys } from '../game-control/game-control';

export const MENU_START_EVENT = 'start';
export const MENU_HIGH_SCORES_EVENT = 'high-scores';
export const MENU_SETTINGS_EVENT = 'settings';
export const MENU_ABOUT_EVENT = 'about';
export const MENU_SLIDE_MS = 600;

const SLIDING_IN_CLASS = 'sliding-in';

class GameMenuElement extends HTMLElement {
    private finalScore?: number;
    private buttonsShown = false;
    private readonly buttons = createRef<HTMLElement>();
    private readonly startButton = createRef<HTMLButtonElement>();

    connectedCallback(): void {
        this.classList.add(GAME_SCREEN_CLASS, 'text-normal');
        this.render();
    }

    slideIn(): void {
        this.showButtons();
        this.style.animationDuration = `${MENU_SLIDE_MS}ms`;
        this.classList.add(SLIDING_IN_CLASS);
        // Showing the menu again after a game would otherwise play the slide again.
        window.setTimeout(() => this.classList.remove(SLIDING_IN_CLASS), MENU_SLIDE_MS);
    }

    showButtons(): void {
        this.buttonsShown = true;
        this.render();
        this.startButton.value?.focus();
    }

    hide(): void {
        this.hidden = true;
    }

    showGameOver(score: number): void {
        this.finalScore = Math.floor(score);
        this.render();
        this.hidden = false;
        this.startButton.value?.focus();
    }

    get start(): HTMLElement {
        return this.startButton.value ?? this;
    }

    private render(): void {
        render(html`
            <div class="game-over game-screen-message" ?hidden=${this.finalScore === undefined}>
                <div class="game-screen-title heading">Game Over</div>
                <div>Score: <span class="final-score">${this.finalScore ?? 0}</span></div>
            </div>
            <div class="menu-buttons game-screen-buttons" ?hidden=${!this.buttonsShown} ${ref(this.buttons)} @keydown=${this.onKeyDown}>
                <button class="game-control start" ${ref(this.startButton)} @click=${this.onStart}>Start</button>
                <button class="game-control high-scores" @click=${this.onHighScores}>High Scores</button>
                <button class="game-control settings" @click=${this.onSettings}>Settings</button>
                <button class="game-control about" @click=${this.onAbout}>About</button>
            </div>`, this);
    }

    private readonly onKeyDown = (event: KeyboardEvent) => moveFocusOnArrowKeys(event, this.buttons.value);

    private readonly onStart = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(MENU_START_EVENT));
    };

    private readonly onHighScores = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(MENU_HIGH_SCORES_EVENT, { detail: event.currentTarget }));
    };

    private readonly onSettings = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(MENU_SETTINGS_EVENT, { detail: event.currentTarget }));
    };

    private readonly onAbout = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(MENU_ABOUT_EVENT, { detail: event.currentTarget }));
    };
}

export const GameMenu = defineOnce('game-menu', GameMenuElement);
export type GameMenu = GameMenuElement;
