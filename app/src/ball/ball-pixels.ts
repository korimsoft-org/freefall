import type { BallColors, Theme } from '../theme/theme';
import type { Point } from '../geometry/geometry';
import { pixelGridToSvg, type PixelGrid } from '../pixel-art/pixel-art';
import { distanceBetween } from '../geometry/vector';
import { aPoint } from '../geometry/point';
import { pixelCentre } from '../pixel-art/pixel-centre';

// How far the light sits from the sprite's corner, as a share of the radius, and how far its glow reaches.
const LIGHT_POSITION = 0.65;
const LIGHT_REACH = 1.6;

// Each pixel of a circle gets a shade from how far it is from a light at the upper left.
export function ballPixels(diameter: number, ball: BallColors): PixelGrid {
    const r = diameter / 2;
    const centre: Point = aPoint(r, r);
    const light: Point = aPoint(r * LIGHT_POSITION, r * LIGHT_POSITION);
    return Array.from({ length: diameter }, (_, y) => Array.from({ length: diameter }, (_, x) => {
        const centreOfPixel: Point = pixelCentre(x, y);
        const distance: number = distanceBetween(centreOfPixel, centre);
        if (distance > r) {
            return null;
        }
        // 0 next to the light, 1 at the far side
        const t = distanceBetween(centreOfPixel, light) / (r * LIGHT_REACH);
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
    return pixelGridToSvg(ballPixels(diameter, theme.ball));
}
