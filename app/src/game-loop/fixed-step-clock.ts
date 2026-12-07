import { clamp } from '../math/clamp';

export type FixedStepClockConfig = {
    stepMs: number,
    maxCatchUpMs: number,
    step: (tick: number) => void,
};

// Runs the game in steps of the same length, however long the frames between them take.
export class FixedStepClock {
    private readonly stepMs: number;
    private readonly maxCatchUpMs: number;
    private readonly step: (tick: number) => void;
    private tick = 0;
    private unspentMs = 0;

    constructor({ stepMs, maxCatchUpMs, step }: FixedStepClockConfig) {
        this.stepMs = stepMs;
        this.maxCatchUpMs = maxCatchUpMs;
        this.step = step;
    }

    // Past the cap the game slows down, rather than spend every frame catching up on the frames before.
    advance(elapsedMs: number): void {
        this.unspentMs += clamp(elapsedMs, 0, this.maxCatchUpMs);
        while (this.unspentMs >= this.stepMs) {
            this.unspentMs -= this.stepMs;
            this.tick++;
            this.step(this.tick);
        }
    }

    // How far the time has got from the last step towards the next one, from 0 up to (but not reaching) 1.
    get share(): number {
        return this.unspentMs / this.stepMs;
    }
}
