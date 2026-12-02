import type { Rect } from '../geometry/geometry';
import type { Theme } from '../theme/theme';

// The board is drawn in art pixels of 2 × 2 board units, so a 300 × 500 board is 150 × 250 art pixels.
export const ART_PIXEL = 2;

export type ColoredRect = Rect & {
    color: string,
};

// How far the light sits from the sprite's corner, as a share of the radius, and how far its glow reaches.
const LIGHT_POSITION = 0.65;
const LIGHT_REACH = 1.6;

// Each pixel of a circle gets a shade from how far it is from a light at the upper left.
export function ballPixels(diameter: number, theme: Theme): (string | null)[][] {
    const r = diameter / 2;
    const { ball } = theme;
    return Array.from({ length: diameter }, (_, y) => Array.from({ length: diameter }, (_, x) => {
        const distance = Math.hypot(x + 0.5 - r, y + 0.5 - r);
        if (distance > r) {
            return null;
        }
        // 0 next to the light, 1 at the far side
        const t = Math.hypot(x + 0.5 - r * LIGHT_POSITION, y + 0.5 - r * LIGHT_POSITION) / (r * LIGHT_REACH);
        if (distance > r - 1) {
            return t > 0.7 ? ball.rimDark : ball.rimLit;
        }
        if (t < 0.25) {
            return ball.highlight;
        }
        if (t < 0.5) {
            return ball.light;
        }
        return t < 0.75 ? ball.mid : ball.shadow;
    }));
}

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
        rects.push({ topLeftCorner: { x: 0, y }, w: width, h: nextY - y, color: fromTop(i) });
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
        rects.push({ topLeftCorner: { x, y }, w: 1, h: 1, color });
    }
    return rects;
}

// The ball as markup for the page, each pixel a square that the browser keeps sharp at any size.
export function ballSvg(diameter: number, theme: Theme): string {
    const rects = ballPixels(diameter, theme).flatMap((row, y) => row.flatMap((color, x) =>
        color === null ? [] : [`<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`]));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${diameter} ${diameter}" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
}

// One spike pointing down from its base at the top: b base, l lit, s shaded, t tip, . empty.
// Its 6 pixels repeat across the strip, so the spikes stand side by side like the teeth of a saw.
const SPIKE_PATTERN = [
    'bbbbbb',
    'lllsss',
    '.llss.',
    '..ts..',
];

export const SPIKE_ART_HEIGHT = SPIKE_PATTERN.length;

export function rectsSvg(width: number, height: number, rects: ColoredRect[]): string {
    const squares = rects.map(r => `<rect x="${r.topLeftCorner.x}" y="${r.topLeftCorner.y}" width="${r.w}" height="${r.h}" fill="${r.color}"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" aria-hidden="true">${squares.join('')}</svg>`;
}

export function spikeStrip(width: number, theme: Theme): ColoredRect[] {
    const { base, light, shade, tip } = theme.spike;
    const colors: Record<string, string> = { b: base, l: light, s: shade, t: tip };
    return SPIKE_PATTERN.flatMap((row, y) => Array.from({ length: width }, (_, x) => row[x % row.length])
        .flatMap((pixel, x) => pixel in colors ? [{ topLeftCorner: { x, y }, w: 1, h: 1, color: colors[pixel] }] : []));
}
