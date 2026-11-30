import { Ball } from '../../ball/ball';
import { Platform } from '../../platform/platform';
import { BAND_COUNT, Theme } from '../../theme/theme';
import { createSprites, Sprites } from '../../sprites/sprites';
import { contextOf, paintRects } from '../../canvas/canvas';
import type { Rect } from '../../pixel-art/pixel-art';
import { GAME_LAYOUT } from './layout';
import { Spikes } from '../../spikes/spikes';

export type Size = {
    width: number,
    height: number,
};

export type { Platform };

export function givenABall(ball: { x: number, y: number, radius: number, board: Size }): Ball {
    return new Ball(ball.x, ball.y, ball.radius, ball.board);
}

export function givenAPlatform(platform: { x: number, y: number, speed: number }): Platform {
    return new Platform(platform.x, platform.y, platform.speed);
}

// 15 moves for the spikes to grow all the way out, as in the game.
export const SPIKE_TIMING = { tickMs: 20, growMs: 300 };

export function givenSpikes(spikes: { movesGrown: number }): Spikes {
    const made = new Spikes(SPIKE_TIMING);
    made.grow();
    for (let i = 0; i < spikes.movesGrown; i++) {
        made.move();
    }
    return made;
}

// jsdom does not load theme.css, so the root gets test colours that are easy to tell apart.
export function givenTheme(): Theme {
    const theme: Theme = {
        backgroundBands: Array.from({ length: BAND_COUNT }, (_, i) => `#00000${i}`),
        boardShade: 'rgba(0, 0, 0, 0.1)',
        ball: { highlight: '#ba1101', light: '#ba1102', mid: '#ba1103', shadow: '#ba1104', rimLit: '#ba1105', rimDark: '#ba1106' },
        platform: { face: '#91a701', top: '#91a702', shadow: '#91a703', glint: '#91a704' },
        star: { far: '#57a201', near: '#57a202', bright: '#57a203', glow: '#57a204' },
        spike: { base: '#5b1c01', light: '#5b1c02', shade: '#5b1c03', tip: '#5b1c04' },
    };
    const variables: Record<string, string> = {
        'board-shade': theme.boardShade,
        'ball-highlight': theme.ball.highlight,
        'ball-light': theme.ball.light,
        'ball-mid': theme.ball.mid,
        'ball-shadow': theme.ball.shadow,
        'ball-rim-lit': theme.ball.rimLit,
        'ball-rim-dark': theme.ball.rimDark,
        'platform-face': theme.platform.face,
        'platform-top': theme.platform.top,
        'platform-shadow': theme.platform.shadow,
        'platform-glint': theme.platform.glint,
        'star-far': theme.star.far,
        'star-near': theme.star.near,
        'star-bright': theme.star.bright,
        'star-glow': theme.star.glow,
        'spike-base': theme.spike.base,
        'spike-light': theme.spike.light,
        'spike-shade': theme.spike.shade,
        'spike-tip': theme.spike.tip,
    };
    theme.backgroundBands.forEach((band, i) => { variables[`background-band-${i}`] = band; });
    for (const [name, value] of Object.entries(variables)) {
        document.documentElement.style.setProperty(`--color-${name}`, value);
    }
    return theme;
}

export function givenSprites(): Sprites {
    return createSprites(givenTheme(), GAME_LAYOUT.board);
}

// Sprites in one plain colour each, with one star in each layer, so a test can tell where each was drawn.
export const PLAIN_SPRITE_COLORS = {
    backdrop: '#bac001',
    farStar: '#fa0001',
    nearStar: '#ea0001',
    ball: '#ba1101',
    platform: '#91a701',
    spike: '#5b1c01',
};

export function givenPlainSprites(stars: { far: { x: number, y: number }, near: { x: number, y: number } }): Sprites {
    const colors = PLAIN_SPRITE_COLORS;
    const star = (spot: { x: number, y: number }, color: string) => givenACanvasPainted(150, 250, [{ ...spot, w: 1, h: 1, color }]);
    return {
        backdrop: givenACanvasPainted(150, 250, [{ x: 0, y: 0, w: 150, h: 250, color: colors.backdrop }]),
        ball: givenACanvasPainted(10, 10, [{ x: 0, y: 0, w: 10, h: 10, color: colors.ball }]),
        platform: givenACanvasPainted(50, 5, [{ x: 0, y: 0, w: 50, h: 5, color: colors.platform }]),
        starLayers: [star(stars.far, colors.farStar), star(stars.near, colors.nearStar)],
        spikes: {
            top: givenACanvasPainted(150, 4, [{ x: 0, y: 0, w: 150, h: 4, color: colors.spike }]),
            bottom: givenACanvasPainted(150, 4, [{ x: 0, y: 0, w: 150, h: 4, color: colors.spike }]),
        },
    };
}

export function givenACanvasPainted(width: number, height: number, rects: Rect[]): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paintRects(contextOf(canvas), rects);
    return canvas;
}

// The game's canvas: one pixel per art pixel of a 300 × 500 board.
export function givenABoardCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 150;
    canvas.height = 250;
    return canvas;
}

// A pixel's colour as '#rrggbb', 'transparent', or 'rgba(r, g, b, a)' where it is partly see-through.
export function pixelAt(canvas: HTMLCanvasElement, x: number, y: number): string {
    return colorOf(contextOf(canvas).getImageData(x, y, 1, 1).data, 0);
}

// Every pixel of the canvas, row by row.
export function pixelsOf(canvas: HTMLCanvasElement): string[][] {
    const data = contextOf(canvas).getImageData(0, 0, canvas.width, canvas.height).data;
    return Array.from({ length: canvas.height }, (_, y) =>
        Array.from({ length: canvas.width }, (_, x) => colorOf(data, 4 * (y * canvas.width + x))));
}

// The pixels of the canvas under a sprite drawn with its corner at (x, y), and 'transparent' where the sprite is,
// so it equals pixelsOf(sprite) if the sprite was drawn there and nothing over it.
export function pixelsUnder(canvas: HTMLCanvasElement, sprite: HTMLCanvasElement, x: number, y: number): string[][] {
    const board = pixelsOf(canvas);
    return pixelsOf(sprite).map((row, dy) => row.map((color, dx) =>
        color === 'transparent' ? 'transparent' : board[y + dy]?.[x + dx] ?? 'outside'));
}

// The colour a pixel gets when one colour is painted over another.
export function paintedOver(under: string, over: string): string {
    return pixelAt(givenACanvasPainted(1, 1, [{ x: 0, y: 0, w: 1, h: 1, color: under }, { x: 0, y: 0, w: 1, h: 1, color: over }]), 0, 0);
}

function colorOf(data: Uint8ClampedArray, i: number): string {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a === 0) {
        return 'transparent';
    }
    if (a < 255) {
        return `rgba(${r}, ${g}, ${b}, ${Math.round(a / 255 * 100) / 100})`;
    }
    return `#${[r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')}`;
}

// Math.random gives these numbers in order and then keeps giving the last one.
export function givenRandomNumbers(...numbers: number[]): void {
    const random = jest.spyOn(Math, 'random');
    for (const number of numbers) {
        random.mockReturnValueOnce(number);
    }
    random.mockReturnValue(numbers[numbers.length - 1]);
}
