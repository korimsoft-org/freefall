import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type {ColoredRect} from '../../app/src/pixel-art/colored-rect.ts';
import {rectsSvg} from '../../app/src/pixel-art/pixel-art.ts';

// Each row's runs of one colour as one rect, so the file stays small.
function rowRuns(grid: PixelGrid): ColoredRect[] {
  return grid.flatMap((row, y) => {
    const runs: ColoredRect[] = [];
    row.forEach((color, x) => {
      const last: ColoredRect | undefined = runs.at(-1);
      if (color === null) {
        return;
      }
      if (last?.color === color && last.position.x + last.w === x) {
        last.w += 1;
      } else {
        runs.push({position: aPoint(x, y), w: 1, h: 1, color});
      }
    });
    return runs;
  });
}

export function iconSvg(grid: PixelGrid): string {
  return `${rectsSvg(grid[0].length, grid.length, rowRuns(grid))}\n`;
}
