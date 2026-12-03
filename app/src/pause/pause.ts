import { html, render } from 'lit-html';
import { createRef, ref } from 'lit-html/directives/ref.js';
import { defineOnce } from '../custom-element/custom-element';
import { GAME_SCREEN_CLASS, moveFocusOnArrowKeys } from '../game-control/game-control';
import { TextStyle } from '../text-style/text-style';

export const PAUSE_RESUME_EVENT = 'resume';
export const PAUSE_SETTINGS_EVENT = 'settings';
export const PAUSE_QUIT_EVENT = 'quit';

class GamePauseElement extends HTMLElement {
    private score = 0;
    private readonly buttons = createRef<HTMLElement>();
    private readonly resumeButton = createRef<HTMLButtonElement>();

    connectedCallback(): void {
        this.classList.add(GAME_SCREEN_CLASS, TextStyle.normal);
        this.render();
    }

    show(score: number): void {
        this.score = Math.floor(score);
        this.render();
        this.hidden = false;
        this.resumeButton.value?.focus();
    }

    hide(): void {
        this.hidden = true;
    }

    private render(): void {
        render(html`
            <div class="game-screen-message">
                <div class="game-screen-title ${TextStyle.heading}">PAUSED</div>
                <div>Score: <span class="pause-score">${this.score}</span></div>
            </div>
            <div class="game-screen-buttons" ${ref(this.buttons)} @keydown=${this.onKeyDown}>
                <button class="game-control resume" ${ref(this.resumeButton)} @click=${this.onResume}>Resume</button>
                <button class="game-control settings" @click=${this.onSettings}>Settings</button>
                <button class="game-control quit" @click=${this.onQuit}>Quit</button>
            </div>`, this);
    }

    private readonly onKeyDown = (event: KeyboardEvent) => moveFocusOnArrowKeys(event, this.buttons.value);

    private readonly onResume = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(PAUSE_RESUME_EVENT));
    };

    private readonly onSettings = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(PAUSE_SETTINGS_EVENT, { detail: event.currentTarget }));
    };

    private readonly onQuit = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(PAUSE_QUIT_EVENT));
    };
}

export const GamePause = defineOnce('game-pause', GamePauseElement);
export type GamePause = GamePauseElement;
