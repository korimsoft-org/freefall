import {aPoint} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {Theme} from '../theme/theme';
import type {WarpGlowShape} from '../renderer/board-visitor';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {gridSprite} from '../pixel-art/sprite-canvas';
import {drawImageAt} from '../pixel-art/art-pixels';
import {
  WARP_GLOW_FILL,
  WARP_GLOW_MARGIN,
  WARP_GLOW_RINGS,
} from './warp-glow-shapes';

type WarpGlowColors = Theme['wormholeGate'];

function glowGrid(area: Size, colors: WarpGlowColors): PixelGrid {
  const letterColors: Record<string, string> = {
    F: colors.faint,
    G: colors.glow,
    C: colors.core,
    W: colors.flare,
  };
  const width: number = area.width + 2 * WARP_GLOW_MARGIN;
  const height: number = area.height + 2 * WARP_GLOW_MARGIN;
  return Array.from({length: height}, (_, y) =>
    Array.from({length: width}, (_, x) => {
      const ring: number = Math.min(x, y, width - 1 - x, height - 1 - y);
      return letterColors[WARP_GLOW_RINGS[ring] ?? WARP_GLOW_FILL];
    }),
  );
}

// An image is painted the first time its size is shown and kept, since only the platforms and the items glow.
export class WarpGlowSprite {
  private readonly colors: WarpGlowColors;
  private readonly painted = new Map<string, HTMLCanvasElement>();

  constructor(colors: WarpGlowColors) {
    this.colors = colors;
  }

  imageOf(area: Size): HTMLCanvasElement {
    const key: string = `${area.width}x${area.height}`;
    const known: HTMLCanvasElement | undefined = this.painted.get(key);
    if (known) {
      return known;
    }
    const image: HTMLCanvasElement = gridSprite(glowGrid(area, this.colors));
    this.painted.set(key, image);
    return image;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    {position, size, alpha}: WarpGlowShape,
  ): void {
    ctx.globalAlpha = alpha;
    drawImageAt(
      ctx,
      this.imageOf(size),
      aPoint(position.x - WARP_GLOW_MARGIN, position.y - WARP_GLOW_MARGIN),
    );
    ctx.globalAlpha = 1;
  }
}

export function createWarpGlowSprite(theme: Theme): WarpGlowSprite {
  return new WarpGlowSprite(theme.wormholeGate);
}
