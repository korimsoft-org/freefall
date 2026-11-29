import { createSprites } from './sprites';
import { givenCanvasContexts, givenTheme } from '../fixtures/fixtures';
import { ballPixels } from '../pixel-art/pixel-art';

afterEach(() => {
    jest.restoreAllMocks();
});

describe('createSprites', () => {
    it('makes one canvas for each image, at its size in art pixels', () => {
        givenCanvasContexts();
        const createElement = jest.spyOn(document, 'createElement');

        const sprites = createSprites(givenTheme());

        const size = (canvas: HTMLCanvasElement) => [canvas.width, canvas.height];
        expect(createElement.mock.calls.filter(([tag]) => tag === 'canvas')).toHaveLength(5);
        expect(size(sprites.backdrop)).toEqual([150, 250]);
        expect(size(sprites.ball)).toEqual([10, 10]);
        expect(size(sprites.platform)).toEqual([50, 5]);
        expect(sprites.starLayers.map(size)).toEqual([[150, 250], [150, 250]]);
    });

    it('paints the ball pixel by pixel from the shaded ball', () => {
        const contexts = givenCanvasContexts();
        const theme = givenTheme();

        const sprites = createSprites(theme);

        const painted = contexts.get(sprites.ball)?.filled.map(({ x, y, color }) => [x, y, color]);
        const expected = ballPixels(10, theme).flatMap((row, y) => row.flatMap((color, x) => color === null ? [] : [[x, y, color]]));
        expect(painted).toEqual(expected);
    });

    it('paints the platform as a block lit at its top left edge and dark at its bottom right edge', () => {
        const contexts = givenCanvasContexts();
        const theme = givenTheme();

        const sprites = createSprites(theme);

        expect(contexts.get(sprites.platform)?.filled).toEqual([
            { x: 0, y: 0, w: 50, h: 5, color: theme.platform.face },
            { x: 0, y: 0, w: 50, h: 1, color: theme.platform.top },
            { x: 0, y: 0, w: 1, h: 5, color: theme.platform.top },
            { x: 0, y: 4, w: 50, h: 1, color: theme.platform.shadow },
            { x: 49, y: 0, w: 1, h: 5, color: theme.platform.shadow },
            { x: 1, y: 1, w: 8, h: 1, color: theme.platform.glint },
        ]);
    });

    it('lays the board shade over the backdrop\'s bands', () => {
        const contexts = givenCanvasContexts();
        const theme = givenTheme();

        const sprites = createSprites(theme);

        const filled = contexts.get(sprites.backdrop)?.filled ?? [];
        expect(filled[0].color).toBe(theme.bands[7]);
        expect(filled.at(-1)).toEqual({ x: 0, y: 0, w: 150, h: 250, color: theme.boardShade });
    });

    it('puts the stars on the same spots every time, the far and the near ones in their own colours', () => {
        const contexts = givenCanvasContexts();
        const theme = givenTheme();
        const stars = () => {
            const sprites = createSprites(theme);
            return sprites.starLayers.map(layer => contexts.get(layer)?.filled ?? []);
        };

        const [far, near] = stars();

        expect(stars()).toEqual([far, near]);
        expect(far.length).toBeGreaterThan(near.length);
        expect(new Set(far.map(star => star.color))).toEqual(new Set([theme.star.far, theme.star.near]));
        expect(new Set(near.map(star => star.color))).toEqual(new Set([theme.star.near, theme.star.bright, theme.star.glow]));
    });
});
