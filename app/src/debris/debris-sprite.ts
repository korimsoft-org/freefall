import type {DebrisShape} from '../renderer/board-visitor';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {gridSprite} from '../pixel-art/sprite-canvas';
import {drawImageAt} from '../pixel-art/art-pixels';

export class DebrisSprite {
  readonly variants: HTMLCanvasElement[];

  constructor(variants: HTMLCanvasElement[]) {
    this.variants = variants;
  }

  draw(ctx: CanvasRenderingContext2D, debris: DebrisShape): void {
    ctx.globalAlpha = debris.alpha;
    for (const {position, variant} of debris.pieces) {
      drawImageAt(ctx, this.variants[variant], position);
    }
    ctx.globalAlpha = 1;
  }
}

export function createDebrisSprite<Pixel extends string>(
  shapes: (Pixel | null)[][][],
  colors: Record<Pixel, string>,
): DebrisSprite {
  const grids: PixelGrid[] = shapes.map(shape =>
    shape.map(row => row.map(pixel => (pixel === null ? null : colors[pixel]))),
  );
  return new DebrisSprite(grids.map(gridSprite));
}
