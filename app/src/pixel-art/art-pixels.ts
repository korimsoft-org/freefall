import type {Point} from 'korimsoft-korimath';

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
