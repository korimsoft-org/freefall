import { ART_PIXEL, ballPixels, ditheredBands, Rect, SPIKE_ART_HEIGHT, spikeStrip } from '../pixel-art/pixel-art';
import { contextOf, paintRects } from '../canvas/canvas';
import type { Size } from '../ball/ball';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from '../platform/platform';
import type { Theme } from '../theme/theme';

const BALL_DIAMETER = 10;

// Every image of the game, drawn once when the page loads; a frame only copies them onto the board.
export type Sprites = {
    backdrop: HTMLCanvasElement,
    ball: HTMLCanvasElement,
    platform: HTMLCanvasElement,
    // The far layer first.
    starLayers: [HTMLCanvasElement, HTMLCanvasElement],
    spikes: { top: HTMLCanvasElement, bottom: HTMLCanvasElement },
};

// One star for so many art pixels of each layer.
const FAR_STAR_AREA = 150;
const NEAR_STAR_AREA = 600;
// Different seeds, so the two layers do not put their stars on the same spots.
const FAR_STAR_SEED = 7;
const NEAR_STAR_SEED = 4111;

export function createSprites(theme: Theme, board: Size): Sprites {
    const boardArt = { width: board.width / ART_PIXEL, height: board.height / ART_PIXEL };
    return {
        backdrop: boardBackdrop(theme, boardArt),
        ball: ballSprite(theme),
        platform: platformBlock(theme),
        starLayers: [farStars(theme, boardArt), nearStars(theme, boardArt)],
        spikes: spikeStrips(theme, boardArt.width),
    };
}

function sprite(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(contextOf(canvas));
    return canvas;
}

function boardBackdrop(theme: Theme, boardArt: Size): HTMLCanvasElement {
    const { width, height } = boardArt;
    return sprite(width, height, ctx => {
        paintRects(ctx, ditheredBands(width, height, theme));
        ctx.fillStyle = theme.boardShade;
        ctx.fillRect(0, 0, width, height);
    });
}

function ballSprite(theme: Theme): HTMLCanvasElement {
    return sprite(BALL_DIAMETER, BALL_DIAMETER, ctx => {
        ballPixels(BALL_DIAMETER, theme).forEach((row, y) => row.forEach((color, x) => {
            if (color !== null) {
                ctx.fillStyle = color;
                ctx.fillRect(x, y, 1, 1);
            }
        }));
    });
}

function platformBlock(theme: Theme): HTMLCanvasElement {
    const w = PLATFORM_WIDTH / ART_PIXEL;
    const h = PLATFORM_HEIGHT / ART_PIXEL;
    const { face, top, shadow, glint } = theme.platform;
    return sprite(w, h, ctx => paintRects(ctx, [
        { x: 0, y: 0, w, h, color: face },
        { x: 0, y: 0, w, h: 1, color: top },
        { x: 0, y: 0, w: 1, h, color: top },
        { x: 0, y: h - 1, w, h: 1, color: shadow },
        { x: w - 1, y: 0, w: 1, h, color: shadow },
        { x: 1, y: 1, w: Math.max(1, Math.floor(w / 6)), h: 1, color: glint },
    ]));
}

function spikeStrips(theme: Theme, width: number): Sprites['spikes'] {
    const pointingDown = spikeStrip(width, theme);
    const pointingUp = pointingDown.map(rect => ({ ...rect, y: SPIKE_ART_HEIGHT - rect.y - rect.h }));
    return {
        top: sprite(width, SPIKE_ART_HEIGHT, ctx => paintRects(ctx, pointingDown)),
        bottom: sprite(width, SPIKE_ART_HEIGHT, ctx => paintRects(ctx, pointingUp)),
    };
}

function farStars(theme: Theme, boardArt: Size): HTMLCanvasElement {
    const { width, height } = boardArt;
    const random = seededRandom(FAR_STAR_SEED);
    const rects: Rect[] = [];
    for (let i = 0; i < width * height / FAR_STAR_AREA; i++) {
        const { x, y } = randomSpot(random, boardArt);
        rects.push({ x, y, w: 1, h: 1, color: random() < 0.85 ? theme.star.far : theme.star.near });
    }
    return sprite(width, height, ctx => paintRects(ctx, rects));
}

function nearStars(theme: Theme, boardArt: Size): HTMLCanvasElement {
    const { width, height } = boardArt;
    const random = seededRandom(NEAR_STAR_SEED);
    const rects: Rect[] = [];
    for (let i = 0; i < width * height / NEAR_STAR_AREA; i++) {
        const { x, y } = randomSpot(random, boardArt);
        const brightness = random();
        // The brightest stars glow on all four sides; they stay off the edges, so the glow is never cut off.
        if (brightness > 0.9 && x > 0 && y > 0 && x < width - 1 && y < height - 1) {
            const glow = theme.star.glow;
            rects.push(
                { x: x - 1, y, w: 1, h: 1, color: glow },
                { x: x + 1, y, w: 1, h: 1, color: glow },
                { x, y: y - 1, w: 1, h: 1, color: glow },
                { x, y: y + 1, w: 1, h: 1, color: glow },
            );
        }
        rects.push({ x, y, w: 1, h: 1, color: brightness > 0.75 ? theme.star.bright : theme.star.near });
    }
    return sprite(width, height, ctx => paintRects(ctx, rects));
}

function randomSpot(random: () => number, boardArt: Size): { x: number, y: number } {
    return { x: Math.floor(random() * boardArt.width), y: Math.floor(random() * boardArt.height) };
}

// The same stars on every page load, unlike Math.random.
function seededRandom(seed: number): () => number {
    let state = seed;
    return () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
    };
}
