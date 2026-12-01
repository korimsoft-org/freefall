import { ART_PIXEL, SPIKE_ART_HEIGHT } from '../pixel-art/pixel-art';
import type { Renderer } from '../renderer/renderer';

// In board units; the ball loses a life where it touches the spikes' tips.
export const SPIKE_HEIGHT = SPIKE_ART_HEIGHT * ART_PIXEL;

export type SpikesTiming = {
    tickMs: number,
    growMs: number,
};

// The spikes grow out of the top and bottom edge in a game and retract into them after it.
export class Spikes {
    private ticks = 0;
    private targetTicks = 0;
    private readonly ticksToGrow: number;

    constructor(timing: SpikesTiming) {
        this.ticksToGrow = Math.round(timing.growMs / timing.tickMs);
    }

    // In board units, from 0 (hidden in the edge) to SPIKE_HEIGHT.
    get shown(): number {
        return SPIKE_HEIGHT * this.ticks / this.ticksToGrow;
    }

    grow(): void {
        this.targetTicks = this.ticksToGrow;
    }

    retract(): void {
        this.targetTicks = 0;
    }

    move(): void {
        this.ticks += Math.sign(this.targetTicks - this.ticks);
    }

    render(renderer: Renderer): void {
        renderer.drawSpikes(this);
    }
}
