import type {Point} from '../geometry/geometry';

export function artPixels(units: number): number {
  return Math.round(units);
}

export function drawImageAt(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  topLeft: Point,
): void {
  ctx.drawImage(image, artPixels(topLeft.x), artPixels(topLeft.y));
}
