import { ballPixels, ballSvg } from './ball-pixels';
import { givenTheme } from '../test/fixtures/fixtures';

const BALL_DIAMETER = 10;

function filled(pixels: (string | null)[][]): boolean[][] {
    return pixels.map(row => row.map(color => color !== null));
}

describe('ballPixels', () => {
    it('is a round sprite: the corners are empty, the middle and the middle of each side are filled', () => {
        const shape = filled(ballPixels(BALL_DIAMETER, givenTheme().ball));

        expect(shape).toHaveLength(10);
        expect(shape.every(row => row.length === 10)).toBe(true);
        expect([shape[0][0], shape[0][9], shape[9][0], shape[9][9]]).toEqual([false, false, false, false]);
        expect([shape[4][4], shape[0][4], shape[9][5], shape[4][0], shape[5][9]]).toEqual([true, true, true, true, true]);
    });

    it('has the same shape mirrored left to right and top to bottom', () => {
        const shape = filled(ballPixels(BALL_DIAMETER, givenTheme().ball));

        expect(shape.map(row => [...row].reverse())).toEqual(shape);
        expect([...shape].reverse()).toEqual(shape);
    });

    it('is lit at the upper left: the highlight there, the shadow and the dark rim at the lower right', () => {
        const theme = givenTheme();
        const pixels = ballPixels(BALL_DIAMETER, theme.ball);

        expect(pixels[3][3]).toBe(theme.ball.highlight);
        expect(pixels[7][7]).toBe(theme.ball.shadow);
        expect(pixels[8][7]).toBe(theme.ball.rimDark);
        expect(pixels[1][2]).toBe(theme.ball.rimLit);
    });
});

describe('ballSvg', () => {
    it('is a sharp-edged SVG with one square of the sprite\'s colour per filled pixel', () => {
        const theme = givenTheme();
        const pixels = ballPixels(6, theme.ball);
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
