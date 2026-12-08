import './hud.css';
import { html, nothing, render } from 'lit-html';
import { styleMap } from 'lit-html/directives/style-map.js';
import { repeat } from 'lit-html/directives/repeat.js';
import { defineOnce } from '../custom-element/custom-element';
import { ballSvg } from '../ball/ball-pixels';
import { SPIKE_HEIGHT } from '../spikes/spikes';
import type { Theme } from '../theme/theme';

const BLINK_PERIOD_MS = 300;
const BLINKS = 3;
export const LIFE_BLINK_MS = BLINK_PERIOD_MS * BLINKS;
export const HUD_ROLL_MS = 300;

const ROLLING_IN_CLASS = 'rolling-in';
const ROLLING_OUT_CLASS = 'rolling-out';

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
    private rollOutEnd?: number;
    private powerUpWidth = 0;
    private powerUpLineWidth = 0;

    connectedCallback(): void {
        this.classList.add('text-normal');
        this.style.animationDuration = `${HUD_ROLL_MS}ms`;
        this.style.top = `${SPIKE_HEIGHT}px`;
        this.render();
    }

    // The ball's markup is built once and shared by every life of every game.
    useTheme(theme: Theme, lifeBallSize: number): void {
        this.lifeBall = ballSvg(lifeBallSize, theme);
    }

    usePowerUpLine(width: number): void {
        this.powerUpLineWidth = width;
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

    // The line moves only by whole pixels of its own width, so most ticks need no new render.
    showPowerUp(remainingShare: number): void {
        const width: number = Math.ceil(remainingShare * this.powerUpLineWidth);
        if (width === this.powerUpWidth) {
            return;
        }
        this.powerUpWidth = width;
        this.render();
    }

    rollIn(): void {
        // A game started while the last one's HUD still rolls out keeps its HUD.
        window.clearTimeout(this.rollOutEnd);
        this.hidden = false;
        this.classList.remove(ROLLING_OUT_CLASS);
        this.classList.add(ROLLING_IN_CLASS);
    }

    // The score stays until the HUD is out of sight, so it does not vanish while rolling out.
    rollOut(): void {
        this.classList.replace(ROLLING_IN_CLASS, ROLLING_OUT_CLASS);
        this.rollOutEnd = window.setTimeout(() => {
            this.hidden = true;
            this.classList.remove(ROLLING_OUT_CLASS);
            this.score = undefined;
            this.powerUpWidth = 0;
            this.render();
        }, HUD_ROLL_MS);
    }

    private loseLife(life: Life): void {
        life.lost = true;
        window.setTimeout(() => {
            this.lives = this.lives.filter(other => other !== life);
            this.render();
        }, LIFE_BLINK_MS);
    }

    private render(): void {
        render(html`
            ${this.score === undefined ? nothing : html`<span class="score">SCORE <span class="score-counter">${this.score}</span></span>`}
            ${this.powerUpWidth === 0 ? nothing : html`<span class="power-up"><span class="power-up-left" style=${styleMap({ width: `${this.powerUpWidth}px` })}></span></span>`}
            <span class="lives">${repeat(this.lives, life => life.id, life => html`
                <span class=${life.lost ? 'life life-lost' : 'life'} style=${life.lost ? LOST_LIFE_STYLE : ''}
                    .innerHTML=${this.lifeBall}></span>`)}</span>`, this);
    }
}

export const GameHud = defineOnce('game-hud', GameHudElement);
export type GameHud = GameHudElement;
