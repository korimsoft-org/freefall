import type { Theme } from '../theme/theme';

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

// The ball as markup for the page, each pixel a square that the browser keeps sharp at any size.
export function ballSvg(diameter: number, theme: Theme): string {
    const rects = ballPixels(diameter, theme).flatMap((row, y) => row.flatMap((color, x) =>
        color === null ? [] : [`<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`]));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${diameter} ${diameter}" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
}
