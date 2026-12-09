import type {ProbeCounts} from './passes.ts';

export const LONG_FRAME_MS = 25;
export const PROBE_GLOBAL = '__freefallProbe';

// Runs in the page before the game and counts the frames drawn.
// Playwright sends it to the page as source text, so it may use nothing from outside itself.
export function pageProbe(longFrameMs: number): void {
  const probe: ProbeCounts = {frames: 0, longFrames: 0};
  Object.assign(window, {__freefallProbe: probe});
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
