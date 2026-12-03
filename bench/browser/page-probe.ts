import type { ProbeCounts } from './passes.ts';

export type ProbeSettings = {
    seed: number,
    longFrameMs: number,
};

export const PROBE_GLOBAL = '__freefallProbe';

// Runs in the page before the game: the same random numbers on every run, and a count of the frames drawn.
// Playwright sends it to the page as source text, so it may use nothing from outside itself.
export function pageProbe({ seed, longFrameMs }: ProbeSettings): void {
    let state: number = seed;
    Math.random = (): number => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
    };
    const probe: ProbeCounts = { frames: 0, longFrames: 0 };
    Object.assign(window, { __freefallProbe: probe });
    let last: number | undefined;
    const count = (time: number): void => {
        if (last !== undefined) {
            probe.frames++;
            if (time - last > longFrameMs) {
                probe.longFrames++;
            }
        }
        last = time;
        requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
}
