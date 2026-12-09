import type {Size} from '../../app/src/geometry/geometry';
import {contextOf} from '../../app/src/canvas/canvas';

export type SheetLook = {
  scale: number;
  // Painted in this order, so a see-through colour such as the board's shade is laid over the ones before it.
  background: string[];
};

export const DEFAULT_SCALE = 8;
export const BOARD_SIZED_SCALE = 1;
export const GAP_ART_PIXELS = 1;

export function defaultScale(images: HTMLCanvasElement[], board: Size): number {
  const boardSized: boolean = images.some(
    image => image.width === board.width && image.height === board.height,
  );
  return boardSized ? BOARD_SIZED_SCALE : DEFAULT_SCALE;
}

export function spriteSheet(
  images: HTMLCanvasElement[],
  {scale, background}: SheetLook,
): HTMLCanvasElement {
  const gap: number = GAP_ART_PIXELS * scale;
  const sheet: HTMLCanvasElement = document.createElement('canvas');
  sheet.width =
    images.reduce((width, image) => width + image.width * scale + gap, 0) + gap;
  sheet.height =
    Math.max(...images.map(image => image.height)) * scale + 2 * gap;
  const ctx: CanvasRenderingContext2D = contextOf(sheet);
  for (const color of background) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
  }
  ctx.imageSmoothingEnabled = false;
  let x: number = gap;
  for (const image of images) {
    ctx.drawImage(image, x, gap, image.width * scale, image.height * scale);
    x += image.width * scale + gap;
  }
  return sheet;
}
