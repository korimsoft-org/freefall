import type { Point, Size } from '../geometry/geometry';
import type { ColoredRect } from '../pixel-art/colored-rect';
import type { Theme } from '../theme/theme';
import { paintRects } from '../canvas/canvas';
import { artPixels, sprite } from '../pixel-art/sprite-canvas';
import type { Starfield } from './starfield';
import { seededRandom } from './seeded-random';

// One star for so many art pixels of each layer.
const FAR_STAR_AREA = 150;
const NEAR_STAR_AREA = 600;
// Different seeds, so the two layers do not put their stars on the same spots.
const FAR_STAR_SEED = 7;
const NEAR_STAR_SEED = 4111;

export class StarLayers {
    readonly far: HTMLCanvasElement;
    readonly near: HTMLCanvasElement;

    constructor(far: HTMLCanvasElement, near: HTMLCanvasElement) {
        this.far = far;
        this.near = near;
    }

    draw(ctx: CanvasRenderingContext2D, starfield: Starfield): void {
        drawLayer(ctx, this.far, starfield.far);
        drawLayer(ctx, this.near, starfield.near);
    }
}

export function createStarLayers(theme: Theme, boardArt: Size): StarLayers {
    return new StarLayers(farStars(theme, boardArt), nearStars(theme, boardArt));
}

// Twice, one copy right below the other, so the layer scrolls up without a gap.
function drawLayer(ctx: CanvasRenderingContext2D, layer: HTMLCanvasElement, offset: number): void {
    const y = artPixels(offset);
    ctx.drawImage(layer, 0, y);
    ctx.drawImage(layer, 0, y + layer.height);
}

function farStars(theme: Theme, boardArt: Size): HTMLCanvasElement {
    const { width, height } = boardArt;
    const random = seededRandom(FAR_STAR_SEED);
    const rects: ColoredRect[] = [];
    for (let i = 0; i < width * height / FAR_STAR_AREA; i++) {
        const { x, y } = randomSpot(random, boardArt);
        rects.push({ position: { x, y }, w: 1, h: 1, color: random() < 0.85 ? theme.star.far : theme.star.near });
    }
    return sprite(width, height, ctx => paintRects(ctx, rects));
}

function nearStars(theme: Theme, boardArt: Size): HTMLCanvasElement {
    const { width, height } = boardArt;
    const random = seededRandom(NEAR_STAR_SEED);
    const rects: ColoredRect[] = [];
    for (let i = 0; i < width * height / NEAR_STAR_AREA; i++) {
        const { x, y } = randomSpot(random, boardArt);
        const brightness = random();
        // The brightest stars glow on all four sides; they stay off the edges, so the glow is never cut off.
        if (brightness > 0.9 && x > 0 && y > 0 && x < width - 1 && y < height - 1) {
            const glow = theme.star.glow;
            rects.push(
                { position: { x: x - 1, y }, w: 1, h: 1, color: glow },
                { position: { x: x + 1, y }, w: 1, h: 1, color: glow },
                { position: { x, y: y - 1 }, w: 1, h: 1, color: glow },
                { position: { x, y: y + 1 }, w: 1, h: 1, color: glow },
            );
        }
        rects.push({ position: { x, y }, w: 1, h: 1, color: brightness > 0.75 ? theme.star.bright : theme.star.near });
    }
    return sprite(width, height, ctx => paintRects(ctx, rects));
}

function randomSpot(random: () => number, boardArt: Size): Point {
    return { x: Math.floor(random() * boardArt.width), y: Math.floor(random() * boardArt.height) };
}
