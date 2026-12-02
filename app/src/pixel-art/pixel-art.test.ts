import { ballPixels, ballSvg, ditheredBands, rectsSvg, spikeStrip } from './pixel-art';
import type { ColoredRect } from '../sprites/colored-rect';
import { givenTheme } from '../test/fixtures/fixtures';
import type { Point } from '../geometry/geometry';

const BALL_DIAMETER = 10;

function filled(pixels: (string | null)[][]): boolean[][] {
    return pixels.map(row => row.map(color => color !== null));
}

function pixelAt(rects: ColoredRect[], { x, y }: Point): string | undefined {
    // later rects are painted over earlier ones
    return rects.filter(({ topLeftCorner: corner, w, h }) => corner.x <= x && x < corner.x + w && corner.y <= y && y < corner.y + h).at(-1)?.color;
}

describe('ballPixels', () => {
    it('is a round sprite: the corners are empty, the middle and the middle of each side are filled', () => {
        const shape = filled(ballPixels(BALL_DIAMETER, givenTheme()));

        expect(shape).toHaveLength(10);
        expect(shape.every(row => row.length === 10)).toBe(true);
        expect([shape[0][0], shape[0][9], shape[9][0], shape[9][9]]).toEqual([false, false, false, false]);
        expect([shape[4][4], shape[0][4], shape[9][5], shape[4][0], shape[5][9]]).toEqual([true, true, true, true, true]);
    });

    it('has the same shape mirrored left to right and top to bottom', () => {
        const shape = filled(ballPixels(BALL_DIAMETER, givenTheme()));

        expect(shape.map(row => [...row].reverse())).toEqual(shape);
        expect([...shape].reverse()).toEqual(shape);
    });

    it('is lit at the upper left: the highlight there, the shadow and the dark rim at the lower right', () => {
        const theme = givenTheme();
        const pixels = ballPixels(BALL_DIAMETER, theme);

        expect(pixels[3][3]).toBe(theme.ball.highlight);
        expect(pixels[7][7]).toBe(theme.ball.shadow);
        expect(pixels[8][7]).toBe(theme.ball.rimDark);
        expect(pixels[1][2]).toBe(theme.ball.rimLit);
    });
});

describe('ditheredBands', () => {
    it('covers every pixel, with the lightest band at the top and the darkest at the bottom', () => {
        const theme = givenTheme();
        const rects = ditheredBands(150, 250, theme);

        for (let y = 0; y < 250; y++) {
            for (let x = 0; x < 150; x++) {
                expect(pixelAt(rects, { x, y })).toBeDefined();
            }
        }
        expect(pixelAt(rects, { x: 10, y: 0 })).toBe(theme.backgroundBands[7]);
        expect(pixelAt(rects, { x: 10, y: 249 })).toBe(theme.backgroundBands[0]);
    });

    it('blends two bands where they meet in rows that alternate their colours like a checkerboard', () => {
        const theme = givenTheme();
        const rects = ditheredBands(150, 250, theme);
        // 250 / 8 = 31.25 rows a band, so the top two bands meet at row 31, with 5 seam rows on each side
        const upper = theme.backgroundBands[7];
        const lower = theme.backgroundBands[6];

        const row = (y: number) => [0, 1, 2, 3].map(x => pixelAt(rects, { x, y }));
        expect(row(25)).toEqual([upper, upper, upper, upper]);
        expect(row(26)).toEqual([upper, lower, upper, lower]);
        expect(row(27)).toEqual([lower, upper, lower, upper]);
        expect(row(31)).toEqual([lower, upper, lower, upper]);
        expect(row(32)).toEqual([upper, lower, upper, lower]);
        expect(row(36)).toEqual([lower, lower, lower, lower]);
    });

    it('paints each band in one rect across the whole width', () => {
        const theme = givenTheme();

        const bandRects = ditheredBands(150, 250, theme).filter(r => r.w === 150);

        expect(bandRects).toHaveLength(8);
        expect(bandRects.reduce((sum, r) => sum + r.h, 0)).toBe(250);
    });
});

describe('ballSvg', () => {
    it('is a sharp-edged SVG with one square of the sprite\'s colour per filled pixel', () => {
        const theme = givenTheme();
        const pixels = ballPixels(6, theme);
        const host = document.createElement('div');

        host.innerHTML = ballSvg(6, theme);

        const svg = host.querySelector('svg') as SVGSVGElement;
        expect(svg.getAttribute('viewBox')).toBe('0 0 6 6');
        expect(svg.getAttribute('shape-rendering')).toBe('crispEdges');
        const squares = Array.from(svg.querySelectorAll('rect'))
            .map(r => [Number(r.getAttribute('x')), Number(r.getAttribute('y')), r.getAttribute('fill')]);
        const expected = pixels.flatMap((row, y) => row.flatMap((color, x) => color === null ? [] : [[x, y, color]]));
        expect(squares).toEqual(expected);
    });
});

describe('rectsSvg', () => {
    it('is a sharp-edged SVG of the given size with one rectangle per rect, in its colour', () => {
        const host = document.createElement('div');

        host.innerHTML = rectsSvg(12, 4, [{ topLeftCorner: { x: 1, y: 2 }, w: 3, h: 1, color: '#123456' }, { topLeftCorner: { x: 0, y: 0 }, w: 12, h: 1, color: '#abcdef' }]);

        const svg = host.querySelector('svg') as SVGSVGElement;
        expect(svg.getAttribute('viewBox')).toBe('0 0 12 4');
        expect(svg.getAttribute('shape-rendering')).toBe('crispEdges');
        const rects = Array.from(svg.querySelectorAll('rect'))
            .map(r => ['x', 'y', 'width', 'height', 'fill'].map(name => r.getAttribute(name)));
        expect(rects).toEqual([['1', '2', '3', '1', '#123456'], ['0', '0', '12', '1', '#abcdef']]);
    });
});

describe('spikeStrip', () => {
    it('is a saw of spikes 6 pixels wide and 4 tall pointing down from a base row, lit on the left and shaded on the right', () => {
        const theme = givenTheme();
        const { base: b, light: l, shade: s, tip: t } = theme.spike;
        const rects = spikeStrip(12, theme);

        const rows = Array.from({ length: 4 }, (_, y) => Array.from({ length: 12 }, (_, x) => pixelAt(rects, { x, y })));

        const _ = undefined;
        expect(rows).toEqual([
            [b, b, b, b, b, b, b, b, b, b, b, b],
            [l, l, l, s, s, s, l, l, l, s, s, s],
            [_, l, l, s, s, _, _, l, l, s, s, _],
            [_, _, t, s, _, _, _, _, t, s, _, _],
        ]);
    });

    it('fills the whole width it is given, and nothing below the 4 rows', () => {
        const rects = spikeStrip(150, givenTheme());

        expect(Math.max(...rects.map(r => r.topLeftCorner.x + r.w))).toBe(150);
        expect(Math.max(...rects.map(r => r.topLeftCorner.y + r.h))).toBe(4);
    });
});
