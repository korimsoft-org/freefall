import './hud.css';
import { html, nothing, render } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { defineOnce } from '../custom-element/custom-element';
import { ART_PIXEL, ballSvg } from '../pixel-art/pixel-art';
import type { Theme } from '../theme/theme';

const BLINK_PERIOD_MS = 300;
const BLINKS = 3;
export const LIFE_BLINK_MS = BLINK_PERIOD_MS * BLINKS;

const LOST_LIFE_STYLE = `animation-duration: ${BLINK_PERIOD_MS}ms; animation-iteration-count: ${BLINKS}`;

export type HudStats = {
    lives: number,
    score: number,
};

type Life = {
    id: number,
    lost: boolean,
};

class GameHudElement extends HTMLElement {
    private score?: number;
    private lives: Life[] = [];
    private nextLifeId = 0;
    private lifeBall = '';

    connectedCallback(): void {
        this.render();
    }

    // The ball's markup is built once and shared by every life of every game.
    useTheme(theme: Theme, lifeBallSize: number): void {
        this.lifeBall = ballSvg(lifeBallSize / ART_PIXEL, theme);
    }

    show(stats: HudStats): void {
        this.score = Math.floor(stats.score);
        const standing = this.lives.filter(life => !life.lost);
        if (stats.lives > standing.length) {
            this.lives = Array.from({ length: stats.lives }, () => ({ id: this.nextLifeId++, lost: false }));
        } else {
            // Blinking balls are always the leftmost ones, so the next loss takes the first ball still standing.
            standing.slice(0, standing.length - stats.lives).forEach(life => this.loseLife(life));
        }
        this.render();
    }

    // Only a running game has a score; the last ball of a game over still blinks out.
    clearScore(): void {
        this.score = undefined;
        this.render();
    }

    private loseLife(life: Life): void {
        life.lost = true;
        window.setTimeout(() => {
            this.lives = this.lives.filter(other => other !== life);
            this.render();
        }, LIFE_BLINK_MS);
    }

    private render(): void {
        // The keys keep each ball in its own element, so a ball still blinking is not cut short when the one before it goes.
        render(html`
            ${this.score === undefined ? nothing : html`<span class="score">SCORE <span class="score-counter">${this.score}</span></span>`}
            <span class="lives">${repeat(this.lives, life => life.id, life => html`
                <span class=${life.lost ? 'life life-lost' : 'life'} style=${life.lost ? LOST_LIFE_STYLE : ''}
                    .innerHTML=${this.lifeBall}></span>`)}</span>`, this);
    }
}

export const GameHud = defineOnce('game-hud', GameHudElement);
export type GameHud = GameHudElement;
