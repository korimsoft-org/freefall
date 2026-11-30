import { Renderer } from './renderer';
import { Starfield } from '../starfield/starfield';
import {
    givenABall,
    givenABoardCanvas,
    givenAPlatform,
    givenPlainSprites,
    givenSpikes,
    pixelAt,
    pixelsOf,
    PLAIN_SPRITE_COLORS,
} from '../test/fixtures/fixtures';
import { contextOf } from '../canvas/canvas';
import type { Ball } from '../ball/ball';
import type { Platform } from '../platform/platform';
import type { Spikes } from '../spikes/spikes';

const BOARD_300_BY_500 = { width: 300, height: 500 };
const { backdrop: BACKDROP, farStar: FAR_STAR, nearStar: NEAR_STAR, ball: BALL, platform: PLATFORM, spike: SPIKE } = PLAIN_SPRITE_COLORS;

type Drawing = {
    board: HTMLCanvasElement,
    renderer: Renderer,
    ball: Ball,
    starfield: Starfield,
    spikes: Spikes,
};

type Spot = { x: number, y: number };

// The ball, radius 10, at (150, 30): its sprite covers art pixels 70 to 79 across and 10 to 19 down.
// The spikes are hidden unless the drawing says how many of their 15 moves they have grown.
function givenARenderer(drawing: { stars: { far: Spot, near: Spot }, platforms: Platform[], spikesGrown?: number }): Drawing {
    const sprites = givenPlainSprites(drawing.stars);
    const board = givenABoardCanvas();
    const ball = givenABall({ x: 150, y: 30, radius: 10, board: BOARD_300_BY_500 });
    const starfield = new Starfield(500);
    const spikes = givenSpikes({ movesGrown: drawing.spikesGrown ?? 0 });
    const renderer = new Renderer(board, starfield, sprites, spikes);
    renderer.show({ ball, platforms: drawing.platforms });
    return { board, renderer, ball, starfield, spikes };
}

function colorsIn(board: HTMLCanvasElement, area: { x: number, y: number, w: number, h: number }): Set<string> {
    return new Set(pixelsOf(board).slice(area.y, area.y + area.h).flatMap(row => row.slice(area.x, area.x + area.w)));
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('Renderer', () => {
    it('draws a frame from the back to the front: backdrop, stars, the ball, then the platforms', () => {
        // the platform's top left corner at art pixel (75, 15), over the ball's lower right quarter
        const { board, renderer } = givenARenderer({
            // the far star under the ball, the near star in the open
            stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ x: 150, y: 30, speed: 0 })],
        });

        renderer.draw();

        expect(pixelAt(board, 0, 0)).toBe(BACKDROP);
        expect(pixelAt(board, 5, 100)).toBe(NEAR_STAR);
        expect(pixelAt(board, 72, 12)).toBe(BALL);
        expect(pixelAt(board, 75, 15)).toBe(PLATFORM);
        expect(pixelAt(board, 74, 15)).toBe(BALL);
    });

    it('draws without smoothing', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.draw();

        expect(contextOf(board).imageSmoothingEnabled).toBe(false);
    });

    it('draws the ball and the platforms at whole art pixels of 2 board units', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.drawBall(ball);
        renderer.drawPlatform(givenAPlatform({ x: 100, y: 200, speed: 0 }));
        renderer.drawPlatform(givenAPlatform({ x: 51, y: 497, speed: 0 }));

        // the ball's sprite starts one radius up and left of its centre (150, 30)
        expect(colorsIn(board, { x: 70, y: 10, w: 10, h: 10 })).toEqual(new Set([BALL]));
        expect(colorsIn(board, { x: 50, y: 100, w: 50, h: 5 })).toEqual(new Set([PLATFORM]));
        // 51 / 2 and 497 / 2, rounded: the platform's top row is the board's last
        expect(colorsIn(board, { x: 26, y: 249, w: 50, h: 1 })).toEqual(new Set([PLATFORM]));
        expect([pixelAt(board, 25, 249), pixelAt(board, 76, 249)]).toEqual(['transparent', 'transparent']);
    });

    it('draws each star layer twice, one copy right below the other, at the layer\'s scroll offset', () => {
        const { board, renderer, starfield } = givenARenderer({ stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } }, platforms: [] });
        starfield.far = -100;
        starfield.near = -301;

        renderer.draw();

        // the far star (72, 12) 50 art pixels up and again 250 below that
        expect(pixelAt(board, 72, 12 - 50 + 250)).toBe(FAR_STAR);
        // -301 / 2 = -150.5, which rounds to -150: the near star (5, 100) goes over the top, its copy shows at 200
        expect(pixelAt(board, 5, 100 - 150 + 250)).toBe(NEAR_STAR);
        expect(pixelAt(board, 5, 100)).toBe(BACKDROP);
    });

    it('draws a frame per animation frame, with the ball where it is at that time', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        renderer.draw();

        ball.x = 170;
        jest.advanceTimersToNextFrame();

        expect([pixelAt(board, 70, 10), pixelAt(board, 80, 10)]).toEqual([BACKDROP, BALL]);
    });

    it('draws only the backdrop and the stars once the game is cleared, and goes on drawing them', () => {
        const { board, renderer, starfield } = givenARenderer({
            stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ x: 200, y: 200, speed: 0 })],
        });
        renderer.draw();

        renderer.clear();
        starfield.near = -200;
        jest.advanceTimersToNextFrame();

        expect(colorsIn(board, { x: 0, y: 0, w: 150, h: 250 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));
        // the near star (5, 100) has risen 100 art pixels
        expect(pixelAt(board, 5, 0)).toBe(NEAR_STAR);
    });

    it('draws the ball and the platforms of the game it is shown', () => {
        const sprites = givenPlainSprites({ far: { x: 0, y: 0 }, near: { x: 1, y: 0 } });
        const board = givenABoardCanvas();
        const renderer = new Renderer(board, new Starfield(500), sprites, givenSpikes({ movesGrown: 0 }));
        renderer.draw();
        expect(colorsIn(board, { x: 0, y: 0, w: 150, h: 250 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));

        const ball = givenABall({ x: 150, y: 30, radius: 10, board: BOARD_300_BY_500 });
        renderer.show({ ball, platforms: [givenAPlatform({ x: 100, y: 200, speed: 0 })] });
        jest.advanceTimersToNextFrame();

        expect([pixelAt(board, 72, 12), pixelAt(board, 50, 100)]).toEqual([BALL, PLATFORM]);
    });

    it('draws no spikes while they are hidden in the edges', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.draw();

        expect(pixelsOf(board).flat()).not.toContain(SPIKE);
    });

    it('draws the grown spikes along the top 4 and the bottom 4 rows of the board', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [], spikesGrown: 15 });

        renderer.draw();

        expect(colorsIn(board, { x: 0, y: 0, w: 150, h: 4 })).toEqual(new Set([SPIKE]));
        expect(colorsIn(board, { x: 0, y: 246, w: 150, h: 4 })).toEqual(new Set([SPIKE]));
        expect([pixelAt(board, 5, 4), pixelAt(board, 5, 245)]).toEqual([BACKDROP, BACKDROP]);
    });

    it('draws half-grown spikes 2 rows out of each edge', () => {
        // 8 of 15 moves: 8 / 15 · 8 = 4.27 board units, 2 art pixels
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [], spikesGrown: 8 });

        renderer.draw();

        expect(colorsIn(board, { x: 0, y: 0, w: 150, h: 2 })).toEqual(new Set([SPIKE]));
        expect(colorsIn(board, { x: 0, y: 248, w: 150, h: 2 })).toEqual(new Set([SPIKE]));
        expect([pixelAt(board, 5, 2), pixelAt(board, 5, 247)]).toEqual([BACKDROP, BACKDROP]);
    });

    it('draws the spikes over a platform leaving at the top', () => {
        // the platform's top row at art pixel row 1, under the spikes; its rows 4 and 5 below them
        const { board, renderer } = givenARenderer({
            stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } },
            platforms: [givenAPlatform({ x: 100, y: 2, speed: 0 })],
            spikesGrown: 15,
        });

        renderer.draw();

        expect(pixelAt(board, 60, 1)).toBe(SPIKE);
        expect(pixelAt(board, 60, 4)).toBe(PLATFORM);
    });

    it('goes on drawing the spikes once the game is cleared, so they can retract', () => {
        const { board, renderer, spikes } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [], spikesGrown: 15 });
        renderer.draw();

        renderer.clear();
        spikes.retract();
        spikes.move();
        jest.advanceTimersToNextFrame();

        // 14 of 15 moves: 7.47 board units, 4 art pixels, still all out
        expect(colorsIn(board, { x: 0, y: 0, w: 150, h: 4 })).toEqual(new Set([SPIKE]));
    });
});
