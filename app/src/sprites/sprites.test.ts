import { createSprites } from './sprites';
import { givenTheme, paintedOver, pixelAt, pixelsOf } from '../test/fixtures/fixtures';
import { ballPixels } from '../pixel-art/pixel-art';
import { GAME_LAYOUT } from '../test/fixtures/layout';

afterEach(() => {
    jest.restoreAllMocks();
});

function colorsIn(canvas: HTMLCanvasElement): Set<string> {
    return new Set(pixelsOf(canvas).flat());
}

function paintedPixels(canvas: HTMLCanvasElement): number {
    return pixelsOf(canvas).flat().filter(color => color !== 'transparent').length;
}

describe('createSprites', () => {
    it('makes one canvas for each image, at its size in art pixels', () => {
        const createElement = jest.spyOn(document, 'createElement');

        const sprites = createSprites(givenTheme(), GAME_LAYOUT.board);

        const size = (canvas: HTMLCanvasElement) => [canvas.width, canvas.height];
        expect(createElement.mock.calls.filter(([tag]) => tag === 'canvas')).toHaveLength(7);
        expect(size(sprites.backdrop)).toEqual([150, 250]);
        expect(size(sprites.ball)).toEqual([10, 10]);
        expect(size(sprites.platform)).toEqual([50, 5]);
        expect(sprites.starLayers.map(size)).toEqual([[150, 250], [150, 250]]);
        expect([size(sprites.spikes.top), size(sprites.spikes.bottom)]).toEqual([[150, 4], [150, 4]]);
    });

    it('paints the top spikes pointing down from the board\'s edge and the bottom ones the same, mirrored to point up', () => {
        const theme = givenTheme();
        const { base, tip } = theme.spike;

        const { spikes } = createSprites(theme, GAME_LAYOUT.board);

        const top = pixelsOf(spikes.top);
        expect(top[0]).toEqual(Array(150).fill(base));
        expect(top[3][2]).toBe(tip);
        expect(pixelsOf(spikes.bottom)).toEqual([...top].reverse());
    });

    it('makes the backdrop and the star layers one pixel per art pixel of the board it is given', () => {
        const sprites = createSprites(givenTheme(), { width: 320, height: 480 });

        const size = (canvas: HTMLCanvasElement) => [canvas.width, canvas.height];
        expect(size(sprites.backdrop)).toEqual([160, 240]);
        expect(sprites.starLayers.map(size)).toEqual([[160, 240], [160, 240]]);
    });

    it('paints the ball pixel by pixel from the shaded ball, transparent around it', () => {
        const theme = givenTheme();

        const sprites = createSprites(theme, GAME_LAYOUT.board);

        const expected = ballPixels(10, theme).map(row => row.map(color => color ?? 'transparent'));
        expect(pixelsOf(sprites.ball)).toEqual(expected);
    });

    it('paints the platform as a block lit at its top left edge and dark at its bottom right edge, with a glint', () => {
        const { platform: colors } = givenTheme();

        const { platform } = createSprites(givenTheme(), GAME_LAYOUT.board);

        const pixels = pixelsOf(platform);
        expect(pixels[0].slice(0, 49)).toEqual(Array(49).fill(colors.top));
        expect(pixels.slice(0, 4).map(row => row[0])).toEqual(Array(4).fill(colors.top));
        expect(pixels[4]).toEqual(Array(50).fill(colors.shadow));
        expect(pixels.map(row => row[49])).toEqual(Array(5).fill(colors.shadow));
        expect(pixels[1].slice(1, 9)).toEqual(Array(8).fill(colors.glint));
        expect(pixels[1][9]).toBe(colors.face);
        expect(pixels[3].slice(1, 49)).toEqual(Array(48).fill(colors.face));
    });

    it('lays the board shade over the backdrop\'s bands, lightest at the top', () => {
        const theme = givenTheme();

        const { backdrop } = createSprites(theme, GAME_LAYOUT.board);

        expect(pixelAt(backdrop, 0, 0)).toBe(paintedOver(theme.backgroundBands[7], theme.boardShade));
        expect(pixelAt(backdrop, 0, 249)).toBe(paintedOver(theme.backgroundBands[0], theme.boardShade));
    });

    it('puts the stars on the same spots every time, the far and the near ones in their own colours', () => {
        const theme = givenTheme();

        const [far, near] = createSprites(theme, GAME_LAYOUT.board).starLayers;
        const [farAgain, nearAgain] = createSprites(theme, GAME_LAYOUT.board).starLayers;

        expect([pixelsOf(farAgain), pixelsOf(nearAgain)]).toEqual([pixelsOf(far), pixelsOf(near)]);
        expect(paintedPixels(far)).toBeGreaterThan(paintedPixels(near));
        expect(colorsIn(far)).toEqual(new Set(['transparent', theme.star.far, theme.star.near]));
        expect(colorsIn(near)).toEqual(new Set(['transparent', theme.star.near, theme.star.bright, theme.star.glow]));
    });
});
