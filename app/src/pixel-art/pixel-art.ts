import type { ColoredRect } from './colored-rect';

// The board is drawn in art pixels of 2 × 2 board units, so a 300 × 500 board is 150 × 250 art pixels.
export const ART_PIXEL = 2;

export function rectsSvg(width: number, height: number, rects: ColoredRect[]): string {
    const squares = rects.map(r => `<rect x="${r.position.x}" y="${r.position.y}" width="${r.w}" height="${r.h}" fill="${r.color}"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" aria-hidden="true">${squares.join('')}</svg>`;
}
