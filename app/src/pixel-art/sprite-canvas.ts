import {contextOf, paintRects} from '../canvas/canvas';
import {gridRects, type PixelGrid} from './pixel-art';

export function sprite(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(contextOf(canvas));
  return canvas;
}

export function gridSprite(grid: PixelGrid): HTMLCanvasElement {
  return sprite(grid[0].length, grid.length, ctx =>
    paintRects(ctx, gridRects(grid)),
  );
}
