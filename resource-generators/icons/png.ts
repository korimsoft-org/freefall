import {createCanvas, type Canvas, type SKRSContext2D} from '@napi-rs/canvas';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';

// The pixel art as a PNG of any size. Where the size is not a whole multiple of the art, some art pixels
// get one screen pixel more than others, so every edge stays sharp.
export function iconPng(grid: PixelGrid, size: number): Buffer {
  const canvas: Canvas = createCanvas(size, size);
  const ctx: SKRSContext2D = canvas.getContext('2d');
  const edge = (art: number): number => Math.round((art * size) / grid.length);
  grid.forEach((row, y) =>
    row.forEach((color, x) => {
      if (color !== null) {
        ctx.fillStyle = color;
        ctx.fillRect(
          edge(x),
          edge(y),
          edge(x + 1) - edge(x),
          edge(y + 1) - edge(y),
        );
      }
    }),
  );
  return canvas.toBuffer('image/png');
}
