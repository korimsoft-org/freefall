import './spikes.css';
import { html, render } from 'lit-html';
import { styleMap } from 'lit-html/directives/style-map.js';
import { defineOnce } from '../custom-element/custom-element';
import { rectsSvg } from '../pixel-art/pixel-art';
import { SPIKE_ART_HEIGHT, spikeStrip } from './spike-strip';
import type { Theme } from '../theme/theme';
import { aPoint } from '../geometry/point';

// In board units; the ball loses a life where it touches the spikes' tips.
export const SPIKE_HEIGHT = SPIKE_ART_HEIGHT;

const GROWN_CLASS = 'grown';

export type SpikesSetup = {
    theme: Theme,
    boardWidth: number,
    moveMs: number,
};

// The spikes grow out of the top and bottom edge in a game and retract into them after it.
class GameSpikesElement extends HTMLElement {
    private top = '';
    private bottom = '';
    private moveMs = 0;

    connectedCallback(): void {
        this.render();
    }

    // The strips' markup is built once and shared by every game.
    setUp(setup: SpikesSetup): void {
        const width = setup.boardWidth;
        const pointingDown = spikeStrip(width, setup.theme);
        const pointingUp = pointingDown.map(rect => ({
            ...rect,
            position: aPoint(rect.position.x, SPIKE_ART_HEIGHT - rect.position.y - rect.h),
        }));
        this.top = rectsSvg(width, SPIKE_ART_HEIGHT, pointingDown);
        this.bottom = rectsSvg(width, SPIKE_ART_HEIGHT, pointingUp);
        this.moveMs = setup.moveMs;
        this.render();
    }

    grow(): void {
        this.classList.add(GROWN_CLASS);
    }

    retract(): void {
        this.classList.remove(GROWN_CLASS);
    }

    private render(): void {
        // One step per art pixel, so the spikes move as 16-bit sprites did, never between pixels.
        const strip = styleMap({
            height: `${SPIKE_HEIGHT}px`,
            transitionDuration: `${this.moveMs}ms`,
            transitionTimingFunction: `steps(${SPIKE_ART_HEIGHT})`,
        });
        render(html`
            <div class="spike-strip spike-strip-top" style=${strip} .innerHTML=${this.top}></div>
            <div class="spike-strip spike-strip-bottom" style=${strip} .innerHTML=${this.bottom}></div>`, this);
    }
}

export const GameSpikes = defineOnce('game-spikes', GameSpikesElement);
export type GameSpikes = GameSpikesElement;
