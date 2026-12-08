import { contextOf, paintRects } from './canvas';
import { pixelsOf } from '../test/fixtures/fixtures';
import { aPoint } from '../geometry/point';

afterEach(() => {
    jest.restoreAllMocks();
});

describe('contextOf', () => {
    it('gives the canvas\'s 2D context', () => {
        const canvas = document.createElement('canvas');

        expect(contextOf(canvas)).toBe(canvas.getContext('2d'));
    });

    it('fails for a canvas without a 2D context', () => {
        // A browser gives none to a canvas that already has another kind of context; jsdom gives one to every canvas.
        const canvas = document.createElement('canvas');
        jest.spyOn(canvas, 'getContext').mockReturnValue(null);

        expect(() => contextOf(canvas)).toThrow('The canvas has no 2D context');
    });
});

describe('paintRects', () => {
    it('fills each rect in its own colour, in order', () => {
        const canvas = document.createElement('canvas');
        canvas.width = 4;
        canvas.height = 3;

        paintRects(contextOf(canvas), [
            { position: aPoint(0, 0), w: 4, h: 2, color: '#111111' },
            { position: aPoint(1, 1), w: 1, h: 1, color: '#222222' },
        ]);

        const [a, b, _] = ['#111111', '#222222', 'transparent'];
        expect(pixelsOf(canvas)).toEqual([
            [a, a, a, a],
            [a, b, a, a],
            [_, _, _, _],
        ]);
    });
});
