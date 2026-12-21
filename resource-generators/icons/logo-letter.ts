import type {Point} from 'korimsoft-korimath';
import {aPoint, aVector} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type {IconColors} from './icon-colors.ts';
import {SIDES_AND_CORNERS, outlineOf, paintGridAt} from './picture.ts';

// The F of the logo, upright, in cells: '#' is filled.
export const LETTER_F: string[] = [
  '##########',
  '##########',
  '##########',
  '###',
  '###',
  '#######',
  '#######',
  '#######',
  '###',
  '###',
  '###',
  '###',
  '###',
];

// The logo's letters lean one cell to the right every this many rows.
const ROWS_PER_SLANT_STEP = 3;
const SHADOW_OFFSETS = [
  aVector(1, 1),
  aVector(1, 2),
  aVector(2, 1),
  aVector(2, 2),
];

// The letter slanted like the logo's and each cell made a square of pixels.
export function letterShape(
  cells: string[],
  pixelsPerCell: number,
): boolean[][] {
  const rows: number = cells.length;
  const slantSteps: number = Math.floor((rows - 1) / ROWS_PER_SLANT_STEP);
  const width: number = Math.max(...cells.map(row => row.length)) + slantSteps;
  const slanted: boolean[][] = cells.map((row, y) => {
    const shift: number = Math.floor((rows - 1 - y) / ROWS_PER_SLANT_STEP);
    return Array.from({length: width}, (_, x) => row[x - shift] === '#');
  });
  return slanted.flatMap(row => {
    const wide: boolean[] = row.flatMap(filled =>
      Array<boolean>(pixelsPerCell).fill(filled),
    );
    return Array.from({length: pixelsPerCell}, () => wide);
  });
}

// Paints the letter like the logo's: bands of colour from top to bottom, an outline and a shadow down and to the right.
export function paintLetter(
  picture: PixelGrid,
  shape: boolean[][],
  at: Point,
  {letter}: IconColors,
): void {
  const height: number = shape.length;
  const face: PixelGrid = shape.map((row, y) =>
    row.map(filled =>
      filled
        ? letter.bands[Math.floor((y * letter.bands.length) / height)]
        : null,
    ),
  );
  const shadow: PixelGrid = shape.map(row =>
    row.map(filled => (filled ? letter.shadow : null)),
  );
  for (const {x, y} of SHADOW_OFFSETS) {
    paintGridAt(picture, shadow, aPoint(at.x + x, at.y + y));
  }
  paintGridAt(
    picture,
    outlineOf(face, SIDES_AND_CORNERS, letter.outline),
    aPoint(at.x - 1, at.y - 1),
  );
  paintGridAt(picture, face, at);
}
