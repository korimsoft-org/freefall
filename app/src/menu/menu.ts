import './menu.css';
import { html, render } from 'lit-html';
import { defineOnce } from '../custom-element/custom-element';

export const MENU_START_EVENT = 'start';
export const MENU_ABOUT_EVENT = 'about';

class GameMenuElement extends HTMLElement {
    private finalScore?: number;

    connectedCallback(): void {
        this.render();
    }

    hide(): void {
        this.hidden = true;
    }

    showGameOver(score: number): void {
        this.finalScore = Math.floor(score);
        this.render();
        this.hidden = false;
    }

    private render(): void {
        render(html`
            <div class="game-over" ?hidden=${this.finalScore === undefined}>
                <div class="game-over-title">Game Over</div>
                <div>Score: <span class="final-score">${this.finalScore ?? 0}</span></div>
            </div>
            <button class="game-control start" @click=${this.onStart}>Start</button>
            <button class="game-control about" @click=${this.onAbout}>About</button>`, this);
    }

    private readonly onStart = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(MENU_START_EVENT));
    };

    private readonly onAbout = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(MENU_ABOUT_EVENT, { detail: event.currentTarget }));
    };
}

export const GameMenu = defineOnce('game-menu', GameMenuElement);
export type GameMenu = GameMenuElement;
