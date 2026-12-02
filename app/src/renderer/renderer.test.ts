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
} from '../test/fixtures/fixtures';
import { contextOf } from '../canvas/canvas';
import type { Ball } from '../ball/ball';
import type { BasicPlatform } from '../platform/basic-platform/basic-platform';
import type { Rect } from '../geometry/geometry';

const { backdrop: BACKDROP, farStar: FAR_STAR, nearStar: NEAR_STAR, ball: BALL, platform: PLATFORM, life: LIFE } = PLAIN_SPRITE_COLORS;

type Drawing = {
    board: HTMLCanvasElement,
    renderer: Renderer,
    ball: Ball,
    starfield: Starfield,
};

type Spot = { x: number, y: number };

// The ball, radius 10, at (150, 30): its sprite covers art pixels 70 to 79 across and 10 to 19 down.
function givenARenderer(drawing: { stars: { far: Spot, near: Spot }, platforms: BasicPlatform[] }): Drawing {
    const sprites = givenPlainSprites(drawing.stars);
    const board = givenABoardCanvas();
    const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
    const starfield = new Starfield(500);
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
        // the platform's top left corner at art pixel (75, 15), over the ball's lower right quarter
        const { board, renderer } = givenARenderer({
            // the far star under the ball, the near star in the open
            stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ position: { x: 150, y: 30 }, speed: 0 })],
        });

        renderer.draw();

        expect(pixelAt(board, { x: 0, y: 0 })).toBe(BACKDROP);
        expect(pixelAt(board, { x: 5, y: 100 })).toBe(NEAR_STAR);
        expect(pixelAt(board, { x: 72, y: 12 })).toBe(BALL);
        expect(pixelAt(board, { x: 75, y: 15 })).toBe(PLATFORM);
        expect(pixelAt(board, { x: 74, y: 15 })).toBe(BALL);
    });

    it('draws without smoothing', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.draw();

        expect(contextOf(board).imageSmoothingEnabled).toBe(false);
    });

    it('draws the ball and the platforms at whole art pixels of 2 board units', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitBall(ball);
        renderer.visitPlatform(givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 }));
        renderer.visitPlatform(givenAPlatform({ position: { x: 51, y: 497 }, speed: 0 }));

        // the ball's sprite starts one radius up and left of its centre (150, 30)
        expect(colorsIn(board, { position: { x: 70, y: 10 }, w: 10, h: 10 })).toEqual(new Set([BALL]));
        expect(colorsIn(board, { position: { x: 50, y: 100 }, w: 50, h: 5 })).toEqual(new Set([PLATFORM]));
        // 51 / 2 and 497 / 2, rounded: the platform's top row is the board's last
        expect(colorsIn(board, { position: { x: 26, y: 249 }, w: 50, h: 1 })).toEqual(new Set([PLATFORM]));
        expect([pixelAt(board, { x: 25, y: 249 }), pixelAt(board, { x: 76, y: 249 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws a heart with its top left corner at its position, at whole art pixels of 2 board units', () => {
        const { board, renderer } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });

        renderer.visitLife({ position: { x: 41, y: 200 } });

        expect(colorsIn(board, { position: { x: 21, y: 100 }, w: 9, h: 8 })).toEqual(new Set([LIFE]));
        expect([pixelAt(board, { x: 20, y: 100 }), pixelAt(board, { x: 30, y: 100 })]).toEqual(['transparent', 'transparent']);
    });

    it('draws each star layer twice, one copy right below the other, at the layer\'s scroll offset', () => {
        const { board, renderer, starfield } = givenARenderer({ stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } }, platforms: [] });
        starfield.far = -100;
        starfield.near = -301;

        renderer.draw();

        // the far star (72, 12) 50 art pixels up and again 250 below that
        expect(pixelAt(board, { x: 72, y: 12 - 50 + 250 })).toBe(FAR_STAR);
        // -301 / 2 = -150.5, which rounds to -150: the near star (5, 100) goes over the top, its copy shows at 200
        expect(pixelAt(board, { x: 5, y: 100 - 150 + 250 })).toBe(NEAR_STAR);
        expect(pixelAt(board, { x: 5, y: 100 })).toBe(BACKDROP);
    });

    it('draws a frame per animation frame, with the ball where it is at that time', () => {
        const { board, renderer, ball } = givenARenderer({ stars: { far: { x: 0, y: 0 }, near: { x: 1, y: 0 } }, platforms: [] });
        renderer.draw();

        ball.position.x = 170;
        jest.advanceTimersToNextFrame();

        expect([pixelAt(board, { x: 70, y: 10 }), pixelAt(board, { x: 80, y: 10 })]).toEqual([BACKDROP, BALL]);
    });

    it('draws only the backdrop and the stars once the game is cleared, and goes on drawing them', () => {
        const { board, renderer, starfield } = givenARenderer({
            stars: { far: { x: 72, y: 12 }, near: { x: 5, y: 100 } },
            platforms: [givenAPlatform({ position: { x: 200, y: 200 }, speed: 0 })],
        });
        renderer.draw();

        renderer.clear();
        starfield.near = -200;
        jest.advanceTimersToNextFrame();

        expect(colorsIn(board, { position: { x: 0, y: 0 }, w: 150, h: 250 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));
        // the near star (5, 100) has risen 100 art pixels
        expect(pixelAt(board, { x: 5, y: 0 })).toBe(NEAR_STAR);
    });

    it('draws the ball and the platforms of the game it is shown', () => {
        const sprites = givenPlainSprites({ far: { x: 0, y: 0 }, near: { x: 1, y: 0 } });
        const board = givenABoardCanvas();
        const renderer = new Renderer(board, new Starfield(500), sprites);
        renderer.draw();
        expect(colorsIn(board, { position: { x: 0, y: 0 }, w: 150, h: 250 })).toEqual(new Set([BACKDROP, FAR_STAR, NEAR_STAR]));

        const ball = givenABall({ position: { x: 150, y: 30 }, radius: 10 });
        const platform = givenAPlatform({ position: { x: 100, y: 200 }, speed: 0 });
        renderer.show({ elements: () => [ball, platform] });
        jest.advanceTimersToNextFrame();

        expect([pixelAt(board, { x: 72, y: 12 }), pixelAt(board, { x: 50, y: 100 })]).toEqual([BALL, PLATFORM]);
    });
});
