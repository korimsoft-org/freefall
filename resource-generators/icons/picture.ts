import type {Point, Vector} from 'korimsoft-korimath';
import {aPoint, aVector} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type {ColoredRect} from '../../app/src/pixel-art/colored-rect.ts';

export const SIDES: Vector[] = [
  aVector(1, 0),
  aVector(-1, 0),
  aVector(0, 1),
  aVector(0, -1),
];
export const SIDES_AND_CORNERS: Vector[] = [
  ...SIDES,
  aVector(1, 1),
  aVector(1, -1),
  aVector(-1, 1),
  aVector(-1, -1),
];

// A square picture, painted from back to front: what is painted later covers what is under it.
export function emptyPicture(size: number): PixelGrid {
  return Array.from({length: size}, () =>
    Array<string | null>(size).fill(null),
  );
}

export function paintPixel(
  picture: PixelGrid,
  {x, y}: Point,
  color: string,
): void {
  if (y >= 0 && y < picture.length && x >= 0 && x < picture[y].length) {
    picture[y][x] = color;
  }
}

export function paintRectsAt(
  picture: PixelGrid,
  rects: ColoredRect[],
  at: Point,
): void {
  for (const {position, w, h, color} of rects) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        paintPixel(
          picture,
          aPoint(at.x + position.x + x, at.y + position.y + y),
          color,
        );
      }
    }
  }
}

// Paints the coloured pixels of the grid with its top left corner at the point.
export function paintGridAt(
  picture: PixelGrid,
  grid: PixelGrid,
  at: Point,
): void {
  grid.forEach((row, y) =>
    row.forEach((color, x) => {
      if (color !== null) {
        paintPixel(picture, aPoint(at.x + x, at.y + y), color);
      }
    }),
  );
}

function isFilled(grid: PixelGrid, x: number, y: number): boolean {
  return (grid[y]?.[x] ?? null) !== null;
}

// The pixels just outside a shape: a grid one pixel wider on every side than the shape's,
// coloured where an empty pixel has a neighbour in the shape.
export function outlineOf(
  grid: PixelGrid,
  neighbours: Vector[],
  color: string,
): PixelGrid {
  return Array.from({length: grid.length + 2}, (_, row) =>
    Array.from({length: grid[0].length + 2}, (_, column) => {
      const x: number = column - 1;
      const y: number = row - 1;
      const touches: boolean =
        !isFilled(grid, x, y) &&
        neighbours.some(({x: dx, y: dy}) => isFilled(grid, x + dx, y + dy));
      return touches ? color : null;
    }),
  );
}

// Every other pixel of the shape, in a checkerboard, in one colour: the shape half seen through.
export function ditherOf(grid: PixelGrid, color: string): PixelGrid {
  return grid.map((row, y) =>
    row.map((cell, x) => (cell !== null && (x + y) % 2 === 0 ? color : null)),
  );
}

// Fills the picture with bands of colour from its bottom to its top, each band as many rows as fit.
export function paintBands(picture: PixelGrid, bottomToTop: string[]): void {
  const size: number = picture.length;
  for (let y = 0; y < size; y++) {
    const fromBottom: number = size - 1 - y;
    const color: string =
      bottomToTop[Math.floor((fromBottom * bottomToTop.length) / size)];
    picture[y].fill(color);
  }
}
