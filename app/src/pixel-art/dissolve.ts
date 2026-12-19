import {sprite} from './sprite-canvas';
import {contextOf} from '../canvas/canvas';

// Bayer's ordered dither: each next pixel to go is the one farthest from those already gone, so the holes stay evenly scattered.
const DISSOLVE_ORDER: number[][] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const DISSOLVE_STEPS: number = DISSOLVE_ORDER.flat().length;
const ALPHA_OFFSET = 3;
const BYTES_PER_PIXEL = 4;

export function dissolveFrames(
  picture: HTMLCanvasElement,
): HTMLCanvasElement[] {
  const {width, height}: HTMLCanvasElement = picture;
  const whole: ImageData = contextOf(picture).getImageData(0, 0, width, height);
  return Array.from({length: DISSOLVE_STEPS}, (_, step) =>
    sprite(width, height, ctx => {
      const frame: ImageData = ctx.createImageData(width, height);
      frame.data.set(whole.data);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (dissolvedAt(x, y) < step) {
            frame.data[(y * width + x) * BYTES_PER_PIXEL + ALPHA_OFFSET] = 0;
          }
        }
      }
      ctx.putImageData(frame, 0, 0);
    }),
  );
}

export function dissolveStep(shareGone: number): number {
  return Math.min(DISSOLVE_STEPS - 1, Math.floor(shareGone * DISSOLVE_STEPS));
}

function dissolvedAt(x: number, y: number): number {
  const row: number[] = DISSOLVE_ORDER[y % DISSOLVE_ORDER.length];
  return row[x % row.length];
}
