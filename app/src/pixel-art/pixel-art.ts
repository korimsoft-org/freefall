import type { Path, Size } from '../geometry/geometry';
import type { ColoredRect } from './colored-rect';

// The board is drawn in art pixels of 1 × 1 board unit, so a 300 × 500 board is 300 × 500 art pixels.
export const ART_PIXEL = 1;

export function artSize(size: Size): Size {
    return { width: size.width / ART_PIXEL, height: size.height / ART_PIXEL };
}

export function pixel(x: number, y: number, color: string): ColoredRect {
    return { position: { x, y }, w: 1, h: 1, color };
}

export function gridRects(grid: (string | null)[][]): ColoredRect[] {
    return grid.flatMap((row, y) => row.flatMap((color, x) => color === null ? [] : [pixel(x, y, color)]));
}

export function rectsSvg(width: number, height: number, rects: ColoredRect[]): string {
    const squares = rects.map(r => `<rect x="${r.position.x}" y="${r.position.y}" width="${r.w}" height="${r.h}" fill="${r.color}"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" aria-hidden="true">${squares.join('')}</svg>`;
}

export function linePixels({ from, to }: Path, color: string): ColoredRect[] {
    const dx: number = to.x - from.x;
    const dy: number = to.y - from.y;
    const steps: number = Math.max(Math.abs(dx), Math.abs(dy), 1);
    return Array.from({ length: steps + 1 }, (_, i) => pixel(Math.round(from.x + dx * i / steps), Math.round(from.y + dy * i / steps), color));
}
