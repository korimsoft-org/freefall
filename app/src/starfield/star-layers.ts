import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {ColoredRect} from '../pixel-art/colored-rect';
import type {Theme} from '../theme/theme';
import {paintRects} from '../canvas/canvas';
import {pixel} from '../pixel-art/pixel-art';
import {sprite} from '../pixel-art/sprite-canvas';
import {artPixels} from '../pixel-art/art-pixels';
import type {StarLayersOffsets} from './starfield';
import {seededRandom} from './seeded-random';

// One star for so many art pixels of each layer.
const FAR_STAR_AREA = 600;
const NEAR_STAR_AREA = 2400;
// Different seeds, so the two layers do not put their stars on the same spots.
const FAR_STAR_SEED = 7;
const NEAR_STAR_SEED = 4111;

export class StarLayers {
  readonly far: HTMLCanvasElement;
  readonly near: HTMLCanvasElement;

  constructor(far: HTMLCanvasElement, near: HTMLCanvasElement) {
    this.far = far;
    this.near = near;
  }

  draw(ctx: CanvasRenderingContext2D, offsets: StarLayersOffsets): void {
    drawLayer(ctx, this.far, offsets.far);
    drawLayer(ctx, this.near, offsets.near);
  }
}

export function createStarLayers(theme: Theme, boardArt: Size): StarLayers {
  return new StarLayers(farStars(theme, boardArt), nearStars(theme, boardArt));
}

// Twice, one copy right below the other, so the layer scrolls up without a gap.
function drawLayer(
  ctx: CanvasRenderingContext2D,
  layer: HTMLCanvasElement,
  offset: number,
): void {
  const y = artPixels(offset);
  ctx.drawImage(layer, 0, y);
  ctx.drawImage(layer, 0, y + layer.height);
}

function farStars(theme: Theme, boardArt: Size): HTMLCanvasElement {
  return starLayer(boardArt, FAR_STAR_SEED, FAR_STAR_AREA, ({x, y}, random) => [
    pixel(x, y, random() < 0.85 ? theme.star.far : theme.star.near),
  ]);
}

function nearStars(theme: Theme, boardArt: Size): HTMLCanvasElement {
  const {width, height} = boardArt;
  return starLayer(
    boardArt,
    NEAR_STAR_SEED,
    NEAR_STAR_AREA,
    ({x, y}, random) => {
      const brightness = random();
      const star = pixel(
        x,
        y,
        brightness > 0.75 ? theme.star.bright : theme.star.near,
      );
      // The brightest stars glow on all four sides; they stay off the edges, so the glow is never cut off.
      if (
        brightness > 0.9 &&
        x > 0 &&
        y > 0 &&
        x < width - 1 &&
        y < height - 1
      ) {
        const glow = theme.star.glow;
        return [
          pixel(x - 1, y, glow),
          pixel(x + 1, y, glow),
          pixel(x, y - 1, glow),
          pixel(x, y + 1, glow),
          star,
        ];
      }
      return [star];
    },
  );
}

function starLayer(
  boardArt: Size,
  seed: number,
  area: number,
  star: (spot: Point, random: () => number) => ColoredRect[],
): HTMLCanvasElement {
  const {width, height} = boardArt;
  const random = seededRandom(seed);
  const rects = Array.from({length: Math.ceil((width * height) / area)}, () =>
    star(randomSpot(random, boardArt), random),
  ).flat();
  return sprite(width, height, ctx => paintRects(ctx, rects));
}

function randomSpot(random: () => number, boardArt: Size): Point {
  return aPoint(
    Math.floor(random() * boardArt.width),
    Math.floor(random() * boardArt.height),
  );
}
