import { Renderer, type ClockSharesBetweenFrames } from './renderer';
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

const ON_A_TICK: ClockSharesBetweenFrames = { stars: 0, game: 0 };
const AT_THE_NEXT_TICK: ClockSharesBetweenFrames = { stars: 0, game: 1 };

const { backdrop: BACKDROP, farStar: FAR_STAR, nearStar: NEAR_STAR, ball: BALL, platform: PLATFORM, life: LIFE, glassPlatform: GLASS_FRAMES, glassShards: SHARD_VARIANTS, stickyPlatform: STICKY_PLATFORM, floatingText: FLOATING_TEXT, fireball: FIREBALL, explosion: CHUNK_VARIANTS, burningBall: BURNING_BALL, flameTrace: FLAME_TRACE } = PLAIN_SPRITE_COLORS;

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

describe('Renderer', () => {
    it('draws a frame from the back to the front: backdrop, stars, the ball, then the platforms', () => {
        // the platform's top left corner at art pixel (150, 30), over the ball's lower right quarter
        const { board, renderer } = givenARenderer({
            // the far star under the ball, the near star in the open
            stars: { far: { x: 145, y: 25 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ position: { x: 150, y: 30 }, speed: 0 })],
        });

        renderer.draw(ON_A_TICK);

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

        renderer.draw(ON_A_TICK);

        expect(colorsIn(board, { position: { x: 280, y: 40 }, w: 40, h: 40 })).toEqual(new Set([BALL]));
        expect([pixelAt(board, { x: 279, y: 40 }), pixelAt(board, { x: 320, y: 79 })]).toEqual([BACKDROP, BACKDROP]);
    });

    it('draws without smoothing', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.draw(ON_A_TICK);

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

        renderer.visitLife({ position: { x: 41.4, y: 200.4 }, previousPosition: { x: 41.4, y: 200.4 } });

        expect(colorsIn(board, { position: { x: 41, y: 200 }, w: 18, h: 16 })).toEqual(new Set([LIFE]));
        expect([pixelAt(board, { x: 40, y: 200 }), pixelAt(board, { x: 59, y: 200 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws a floating text on its way between ticks, at its alpha: "." halfway from (10, 30) to (10, 20) rests on (10, 25)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        renderer.draw({ stars: 0, game: 0.5 });

        renderer.visitFloatingText({ text: '.', position: { x: 10, y: 20 }, previousPosition: { x: 10, y: 30 }, alpha: 1 });

        expect(pixelAt(board, { x: 10, y: 23 })).toBe(FLOATING_TEXT.face);
        expect(pixelAt(board, { x: 10, y: 24 })).toBe(FLOATING_TEXT.outline);
    });

    it('draws a glass platform in the frame of its crack stage, with its top left corner at its position (51.4, 200.4), rounded to (51, 200)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitGlassPlatform({ position: { x: 51.4, y: 200.4 }, previousPosition: { x: 51.4, y: 200.4 }, crackStage: 2 });

        expect(colorsIn(board, { position: { x: 51, y: 200 }, w: 100, h: 10 })).toEqual(new Set([GLASS_FRAMES[2]]));
        expect([pixelAt(board, { x: 50, y: 200 }), pixelAt(board, { x: 151, y: 200 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws a sticky platform with its top left corner at its position (51.4, 200.4), rounded to (51, 200)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitStickyPlatform({ position: { x: 51.4, y: 200.4 }, previousPosition: { x: 51.4, y: 200.4 } });

        expect(colorsIn(board, { position: { x: 51, y: 200 }, w: 100, h: 10 })).toEqual(new Set([STICKY_PLATFORM]));
        expect([pixelAt(board, { x: 50, y: 200 }), pixelAt(board, { x: 151, y: 200 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws each glass shard in its variant at its position', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitGlassShards({
            pieces: [
                { position: { x: 10, y: 20 }, previousPosition: { x: 10, y: 20 }, variant: 0 },
                { position: { x: 30, y: 40 }, previousPosition: { x: 30, y: 40 }, variant: 2 },
            ],
            alpha: 1,
        });

        expect([pixelAt(board, { x: 10, y: 20 }), pixelAt(board, { x: 30, y: 40 })]).toEqual([SHARD_VARIANTS[0], SHARD_VARIANTS[2]]);
    });

    it('draws a fireball with its top left corner at its position (41.4, 200.4), rounded to the whole art pixel (41, 200)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitFireball({ position: { x: 41.4, y: 200.4 }, previousPosition: { x: 41.4, y: 200.4 } });

        expect(colorsIn(board, { position: { x: 41, y: 200 }, w: 11, h: 15 })).toEqual(new Set([FIREBALL]));
        expect([pixelAt(board, { x: 40, y: 200 }), pixelAt(board, { x: 52, y: 200 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws each explosion chunk in its variant on its way between ticks: halfway from (10, 30) to (10, 20) is (10, 25)', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        renderer.draw({ stars: 0, game: 0.5 });

        renderer.visitExplosion({
            chunks: [
                { position: { x: 10, y: 20 }, previousPosition: { x: 10, y: 30 }, variant: 1 },
                { position: { x: 50, y: 60 }, previousPosition: { x: 50, y: 60 }, variant: 3 },
            ],
            alpha: 1,
        });

        expect([pixelAt(board, { x: 10, y: 25 }), pixelAt(board, { x: 50, y: 60 })]).toEqual([CHUNK_VARIANTS[1], CHUNK_VARIANTS[3]]);
    });

    it('draws a burning ball in its first flame at the start of its fire', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        ball.fire.start(10);

        renderer.draw(ON_A_TICK);

        expect(colorsIn(board, { position: { x: 140, y: 20 }, w: 20, h: 20 })).toEqual(new Set([BURNING_BALL[0]]));
    });

    it('trails the flame behind a burning ball that moved from (150, 30) to (150, 34), drawn at (150, 34): its far puff, 10 + 12 above, shows at art pixel (150, 12)', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        ball.fire.start(10);
        ball.position = { x: 150, y: 34 };

        renderer.draw(AT_THE_NEXT_TICK);

        expect(pixelAt(board, { x: 150, y: 12 })).toBe(FLAME_TRACE[0]);
    });

    it('trails no flame behind a ball that does not burn, moved from (150, 30) to (150, 34), drawn at (150, 34): the backdrop at art pixel (150, 12)', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        ball.position = { x: 150, y: 34 };

        renderer.draw(AT_THE_NEXT_TICK);

        expect(pixelAt(board, { x: 150, y: 12 })).toBe(BACKDROP);
    });

    it('draws each star layer twice, one copy right below the other, at the layer\'s scroll offset', () => {
        const { board, renderer, starfield } = givenARenderer({ stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } }, platforms: [] });
        starfield.far = -100;
        starfield.near = -301.4;

        renderer.draw(ON_A_TICK);

        // the far star (72, 12) 100 art pixels up and again 500 below that
        expect(pixelAt(board, { x: 72, y: 12 - 100 + 500 })).toBe(FAR_STAR);
        // -301.4 rounds to -301: the near star (5, 100) goes over the top, its copy shows at 299
        expect(pixelAt(board, { x: 5, y: 100 - 301 + 500 })).toBe(NEAR_STAR);
        expect(pixelAt(board, { x: 5, y: 100 })).toBe(BACKDROP);
    });

    it('draws the ball where it is at the time of each frame', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        renderer.draw(ON_A_TICK);

        ball.position.x = 170;
        ball.previousPosition.x = 170;
        renderer.draw(ON_A_TICK);

        expect([pixelAt(board, { x: 140, y: 20 }), pixelAt(board, { x: 160, y: 20 })]).toEqual([BACKDROP, BALL]);
    });

    it('draws only the backdrop and the stars once the game is cleared, and goes on drawing them', () => {
        const { board, renderer, starfield } = givenARenderer({
            stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ position: { x: 200, y: 200 }, speed: 0 })],
        });
        renderer.draw(ON_A_TICK);

        renderer.clear();
        starfield.near = -100;
        renderer.draw(ON_A_TICK);

        expect(colorsIn(board, { position: { x: 0, y: 0 }, w: 300, h: 500 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));
        // the near star (5, 100) has risen 100 art pixels
        expect(pixelAt(board, { x: 5, y: 0 })).toBe(NEAR_STAR);
    });

    it('draws the ball and the platforms of the game it is shown', () => {
        const sprites = givenPlainSprites({ far: { x: 0, y: 0 }, near: { x: 1, y: 0 } });
        const board = givenABoardCanvas();
        const renderer = new Renderer(board, new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP), sprites);
        renderer.draw(ON_A_TICK);
        expect(colorsIn(board, { position: { x: 0, y: 0 }, w: 300, h: 500 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));

        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 });
        renderer.show({ elements: () => [ball, platform] });
        renderer.draw(ON_A_TICK);

        expect([pixelAt(board, { x: 145, y: 25 }), pixelAt(board, { x: 100, y: 200 })]).toEqual([BALL, PLATFORM]);
    });

    it('draws a platform part of the way from where it was to where it is: halfway from y 206 to y 200 is y 203', () => {
        const platform: BasicPlatform = givenAPlatform({ position: { x: 100, y: 206 }, speed: -6 });
        platform.move();
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [platform] });

        renderer.draw({ stars: 0, game: 0.5 });

        expect(colorsIn(board, { position: { x: 100, y: 203 }, w: 100, h: 10 })).toEqual(new Set([PLATFORM]));
        expect([pixelAt(board, { x: 100, y: 202 }), pixelAt(board, { x: 100, y: 213 })]).toEqual([BACKDROP, BACKDROP]);
    });

    it('draws the ball part of the way from where it was, rounded to whole art pixels: a quarter of the way from x 150 to x 162 is x 153', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        ball.position = { x: 162, y: 30 };

        renderer.draw({ stars: 0, game: 0.25 });

        // the ball's sprite starts one radius left of its centre: art pixels 143 to 162
        expect(colorsIn(board, { position: { x: 143, y: 20 }, w: 20, h: 20 })).toEqual(new Set([BALL]));
        expect([pixelAt(board, { x: 142, y: 30 }), pixelAt(board, { x: 163, y: 30 })]).toEqual([BACKDROP, BACKDROP]);
    });

    it('draws the stars part of the way to their next move: halfway to a near layer move of 0.45 × 6 = 2.7 is 1.35, rounded to 1 art pixel up', () => {
        const sprites = givenPlainSprites({ far: { x: 0, y: 0 }, near: { x: 5, y: 100 } });
        const board: HTMLCanvasElement = givenABoardCanvas();
        const renderer: Renderer = new Renderer(board, new Starfield(500, -6), sprites);

        renderer.draw({ stars: 0.5, game: 0 });

        expect([pixelAt(board, { x: 5, y: 99 }), pixelAt(board, { x: 5, y: 100 })]).toEqual([NEAR_STAR, BACKDROP]);
    });
});
