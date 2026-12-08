import type { ColoredRect } from '../pixel-art/colored-rect';
import type { Theme } from '../theme/theme';
import { pixel } from '../pixel-art/pixel-art';
import { aPoint } from '../geometry/point';

// About one seam row per 6 rows of band, so the dither grows with the bands.
const BAND_ROWS_PER_SEAM_ROW = 6;

// The bands from the darkest at the bottom to the lightest at the top. Where two bands meet,
// each reaches into the other in a checkerboard, which blends them without a new colour.
export function ditheredBands(width: number, height: number, theme: Theme): ColoredRect[] {
    const bands = theme.backgroundBands;
    const count = bands.length;
    const bandHeight = height / count;
    const seamRows = Math.max(1, Math.round(bandHeight / BAND_ROWS_PER_SEAM_ROW));
    const rects: ColoredRect[] = [];
    const fromTop = (i: number): string => bands[count - 1 - i];

    for (let i = 0; i < count; i++) {
        const y = Math.floor(i * bandHeight);
        const nextY = i === count - 1 ? height : Math.floor((i + 1) * bandHeight);
        rects.push({ position: aPoint(0, y), w: width, h: nextY - y, color: fromTop(i) });
    }
    for (let i = 1; i < count; i++) {
        const edge = Math.floor(i * bandHeight);
        for (let y = edge - seamRows; y < edge; y++) {
            rects.push(...checkerRow(width, y, (y + 1) % 2, fromTop(i)));
        }
        for (let y = edge; y < edge + seamRows; y++) {
            rects.push(...checkerRow(width, y, y % 2, fromTop(i - 1)));
        }
    }
    return rects;
}

function checkerRow(width: number, y: number, firstX: number, color: string): ColoredRect[] {
    const rects: ColoredRect[] = [];
    for (let x = firstX; x < width; x += 2) {
        rects.push(pixel(x, y, color));
    }
    return rects;
}
