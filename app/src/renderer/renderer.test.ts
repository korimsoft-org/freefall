import { Renderer } from './renderer';
import { Starfield } from '../starfield/starfield';
import {
    drawnAt,
    FakeContext,
    givenABall,
    givenACanvasDrawingInto,
    givenAFakeContext,
    givenAPlatform,
    givenSprites,
} from '../fixtures/fixtures';
import type { Ball } from '../ball/ball';
import type { Platform } from '../platform/platform';
import type { Sprites } from '../sprites/sprites';

const BOARD_300_BY_500 = { width: 300, height: 500 };

type Drawing = {
    ctx: FakeContext,
    sprites: Sprites,
    renderer: Renderer,
    ball: Ball,
    starfield: Starfield,
};

function givenARenderer(platforms: Platform[] = []): Drawing {
    const ctx = givenAFakeContext();
    const sprites = givenSprites();
    const ball = givenABall({ x: 150, y: 30, radius: 10, board: BOARD_300_BY_500 });
    const starfield = new Starfield(500);
    const renderer = new Renderer(givenACanvasDrawingInto(ctx, BOARD_300_BY_500), { ball, platforms, starfield }, sprites);
    return { ctx, sprites, renderer, ball, starfield };
}

function drawnImages(ctx: FakeContext, sprites: Sprites): string[] {
    const names = new Map<unknown, string>([
        [sprites.backdrop, 'backdrop'],
        [sprites.starLayers[0], 'far stars'],
        [sprites.starLayers[1], 'near stars'],
        [sprites.ball, 'ball'],
        [sprites.platform, 'platform'],
    ]);
    return ctx.drawImage.mock.calls.map(([image]) => names.get(image) ?? 'unknown');
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
});

describe('Renderer', () => {
    it('draws a frame from the back to the front: backdrop, far and near stars, the ball, then every platform', () => {
        const platforms = [givenAPlatform({ x: 0, y: 200, speed: 0 }), givenAPlatform({ x: 150, y: 400, speed: 0 })];
        const { ctx, sprites, renderer } = givenARenderer(platforms);

        renderer.draw();

        expect(drawnImages(ctx, sprites)).toEqual([
            'backdrop', 'far stars', 'far stars', 'near stars', 'near stars', 'ball', 'platform', 'platform',
        ]);
        expect(ctx.drawImage).toHaveBeenCalledWith(sprites.backdrop, 0, 0);
    });

    it('draws only copies of the sprites, without smoothing them', () => {
        const { ctx, renderer } = givenARenderer([givenAPlatform({ x: 0, y: 200, speed: 0 })]);

        renderer.draw();

        expect(ctx.imageSmoothingEnabled).toBe(false);
        expect(ctx.fillRect).not.toHaveBeenCalled();
    });

    it('draws the ball and the platforms at whole art pixels of 2 board units', () => {
        const { ctx, sprites, renderer, ball } = givenARenderer();

        renderer.drawBall(ball);
        renderer.drawPlatform(givenAPlatform({ x: 100, y: 200, speed: 0 }));
        renderer.drawPlatform(givenAPlatform({ x: 51, y: 497, speed: 0 }));

        // the ball's sprite starts one radius up and left of its centre (150, 30)
        expect(ctx.drawImage).toHaveBeenCalledWith(sprites.ball, 70, 10);
        expect(ctx.drawImage).toHaveBeenCalledWith(sprites.platform, 50, 100);
        // 51 / 2 and 497 / 2, rounded
        expect(ctx.drawImage).toHaveBeenCalledWith(sprites.platform, 26, 249);
    });

    it('draws each star layer twice, one copy right below the other, at the layer\'s scroll offset', () => {
        const { ctx, sprites, renderer, starfield } = givenARenderer();
        starfield.far = -100;
        starfield.near = -301;

        renderer.draw();

        const [far, near] = sprites.starLayers;
        expect(ctx.drawImage).toHaveBeenCalledWith(far, 0, -50);
        expect(ctx.drawImage).toHaveBeenCalledWith(far, 0, -50 + 250);
        // -301 / 2 = -150.5, which rounds to -150
        expect(ctx.drawImage).toHaveBeenCalledWith(near, 0, -150);
        expect(ctx.drawImage).toHaveBeenCalledWith(near, 0, -150 + 250);
    });

    it('keeps drawing a frame per animation frame until stopped', () => {
        const { ctx, sprites, renderer } = givenARenderer();

        renderer.draw();
        jest.advanceTimersToNextFrame();
        jest.advanceTimersToNextFrame();
        expect(drawnAt(ctx, sprites.backdrop)).toHaveLength(3);

        renderer.stop();
        jest.advanceTimersToNextFrame();
        expect(drawnAt(ctx, sprites.backdrop)).toHaveLength(3);
    });

    it('draws what the ball looks like at the time of each frame', () => {
        const { ctx, sprites, renderer, ball } = givenARenderer();
        renderer.draw();

        ball.x = 170;
        jest.advanceTimersToNextFrame();

        expect(drawnAt(ctx, sprites.ball).at(-1)).toEqual({ x: 160, y: 20 });
    });
});
