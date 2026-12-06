import { Renderer } from './renderer';
import { Starfield } from '../starfield/starfield';
import {
    givenABall,
    givenABoardCanvas,
    givenAPlatform,
    givenPlainSprites,
    pixelAt,
    pixelsOf,
    PLAIN_SPRITE_COLORS,
    PLATFORM_SPEED_3_PER_TICK_UP,
} from '../test/fixtures/fixtures';
import { contextOf } from '../canvas/canvas';
import type { Ball } from '../ball/ball';
import type { BasicPlatform } from '../platform/basic-platform/basic-platform';
import type { Rect } from '../geometry/geometry';

const { backdrop: BACKDROP, farStar: FAR_STAR, nearStar: NEAR_STAR, ball: BALL, platform: PLATFORM, life: LIFE, glassPlatform: GLASS_FRAMES, glassShards: SHARD_VARIANTS } = PLAIN_SPRITE_COLORS;

type Drawing = {
    board: HTMLCanvasElement,
    renderer: Renderer,
    ball: Ball,
    starfield: Starfield,
};

type Spot = { x: number, y: number };

// The ball, radius 10, at (150, 30): its sprite covers art pixels 140 to 159 across and 20 to 39 down.
function givenARenderer(drawing: { stars: { far: Spot, near: Spot }, platforms: BasicPlatform[] }): Drawing {
    const sprites = givenPlainSprites(drawing.stars);
    const board = givenABoardCanvas();
    const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
    const starfield = new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP);
    const renderer = new Renderer(board, starfield, sprites);
    renderer.show({ elements: () => [ball, ...drawing.platforms] });
    return { board, renderer, ball, starfield };
}

function colorsIn(board: HTMLCanvasElement, { position: { x, y }, w, h }: Rect): Set<string> {
    return new Set(pixelsOf(board).slice(y, y + h).flatMap(row => row.slice(x, x + w)));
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
        // the platform's top left corner at art pixel (150, 30), over the ball's lower right quarter
        const { board, renderer } = givenARenderer({
            // the far star under the ball, the near star in the open
            stars: { far: { x: 145, y: 25 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ position: { x: 150, y: 30 }, speed: 0 })],
        });

        renderer.draw();

        expect(pixelAt(board, { x: 0, y: 0 })).toBe(BACKDROP);
        expect(pixelAt(board, { x: 5, y: 100 })).toBe(NEAR_STAR);
        expect(pixelAt(board, { x: 145, y: 25 })).toBe(BALL);
        expect(pixelAt(board, { x: 150, y: 30 })).toBe(PLATFORM);
        expect(pixelAt(board, { x: 149, y: 30 })).toBe(BALL);
    });

    it('draws at the canvas\'s whole number of pixels per art pixel: the ball, radius 10, at (150, 30) over canvas pixels 280 to 319 and 40 to 79 on a 600 × 1000 canvas', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        board.width = 600;
        board.height = 1000;

        renderer.draw();

        expect(colorsIn(board, { position: { x: 280, y: 40 }, w: 40, h: 40 })).toEqual(new Set([BALL]));
        expect([pixelAt(board, { x: 279, y: 40 }), pixelAt(board, { x: 320, y: 79 })]).toEqual([BACKDROP, BACKDROP]);
        expect(contextOf(board).imageSmoothingEnabled).toBe(false);
    });

    it('draws without smoothing', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.draw();

        expect(contextOf(board).imageSmoothingEnabled).toBe(false);
    });

    it('draws the ball and the platforms at whole art pixels, the platform at (51.4, 498.6) from (51, 499), the last row of the board', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitBall(ball);
        renderer.visitPlatform(givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 }));
        renderer.visitPlatform(givenAPlatform({ position: { x: 51.4, y: 498.6 }, speed: 0 }));

        // the ball's sprite starts one radius up and left of its centre (150, 30)
        expect(colorsIn(board, { position: { x: 140, y: 20 }, w: 20, h: 20 })).toEqual(new Set([BALL]));
        expect(colorsIn(board, { position: { x: 100, y: 200 }, w: 100, h: 10 })).toEqual(new Set([PLATFORM]));
        expect(colorsIn(board, { position: { x: 51, y: 499 }, w: 100, h: 1 })).toEqual(new Set([PLATFORM]));
        expect([pixelAt(board, { x: 50, y: 499 }), pixelAt(board, { x: 151, y: 499 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws a heart with its top left corner at its position (41.4, 200.4), rounded to the whole art pixel (41, 200)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitLife({ position: { x: 41.4, y: 200.4 } });

        expect(colorsIn(board, { position: { x: 41, y: 200 }, w: 18, h: 16 })).toEqual(new Set([LIFE]));
        expect([pixelAt(board, { x: 40, y: 200 }), pixelAt(board, { x: 59, y: 200 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws a glass platform in the frame of its crack stage, with its top left corner at its position (51.4, 200.4), rounded to (51, 200)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitGlassPlatform({ position: { x: 51.4, y: 200.4 }, crackStage: 2 });

        expect(colorsIn(board, { position: { x: 51, y: 200 }, w: 100, h: 10 })).toEqual(new Set([GLASS_FRAMES[2]]));
        expect([pixelAt(board, { x: 50, y: 200 }), pixelAt(board, { x: 151, y: 200 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws each glass shard in its variant at its position', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitGlassShards({ pieces: [{ position: { x: 10, y: 20 }, variant: 0 }, { position: { x: 30, y: 40 }, variant: 2 }], alpha: 1 });

        expect([pixelAt(board, { x: 10, y: 20 }), pixelAt(board, { x: 30, y: 40 })]).toEqual([SHARD_VARIANTS[0], SHARD_VARIANTS[2]]);
    });

    it('draws each star layer twice, one copy right below the other, at the layer\'s scroll offset', () => {
        const { board, renderer, starfield } = givenARenderer({ stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } }, platforms: [] });
        starfield.far = -100;
        starfield.near = -301.4;

        renderer.draw();

        // the far star (72, 12) 100 art pixels up and again 500 below that
        expect(pixelAt(board, { x: 72, y: 12 - 100 + 500 })).toBe(FAR_STAR);
        // -301.4 rounds to -301: the near star (5, 100) goes over the top, its copy shows at 299
        expect(pixelAt(board, { x: 5, y: 100 - 301 + 500 })).toBe(NEAR_STAR);
        expect(pixelAt(board, { x: 5, y: 100 })).toBe(BACKDROP);
    });

    it('draws a frame per animation frame, with the ball where it is at that time', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        renderer.draw();

        ball.position.x = 170;
        jest.advanceTimersToNextFrame();

        expect([pixelAt(board, { x: 140, y: 20 }), pixelAt(board, { x: 160, y: 20 })]).toEqual([BACKDROP, BALL]);
    });

    it('draws only the backdrop and the stars once the game is cleared, and goes on drawing them', () => {
        const { board, renderer, starfield } = givenARenderer({
            stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ position: { x: 200, y: 200 }, speed: 0 })],
        });
        renderer.draw();

        renderer.clear();
        starfield.near = -100;
        jest.advanceTimersToNextFrame();

        expect(colorsIn(board, { position: { x: 0, y: 0 }, w: 300, h: 500 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));
        // the near star (5, 100) has risen 100 art pixels
        expect(pixelAt(board, { x: 5, y: 0 })).toBe(NEAR_STAR);
    });

    it('draws the ball and the platforms of the game it is shown', () => {
        const sprites = givenPlainSprites({ far: { x: 0, y: 0 }, near: { x: 1, y: 0 } });
        const board = givenABoardCanvas();
        const renderer = new Renderer(board, new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP), sprites);
        renderer.draw();
        expect(colorsIn(board, { position: { x: 0, y: 0 }, w: 300, h: 500 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));

        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 });
        renderer.show({ elements: () => [ball, platform] });
        jest.advanceTimersToNextFrame();

        expect([pixelAt(board, { x: 145, y: 25 }), pixelAt(board, { x: 100, y: 200 })]).toEqual([BALL, PLATFORM]);
    });
});
