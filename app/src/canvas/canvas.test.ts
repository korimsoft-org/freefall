import { contextOf, paintRects } from './canvas';
import { givenACanvasDrawingInto, givenAFakeContext } from '../fixtures/fixtures';

afterEach(() => {
    jest.restoreAllMocks();
});

describe('contextOf', () => {
    it('gives the canvas\'s 2D context', () => {
        const ctx = givenAFakeContext();

        expect(contextOf(givenACanvasDrawingInto(ctx, { width: 10, height: 10 }))).toBe(ctx);
    });

    it('fails for a canvas without a 2D context', () => {
        const canvas = document.createElement('canvas');
        jest.spyOn(canvas, 'getContext').mockReturnValue(null);

        expect(() => contextOf(canvas)).toThrow('The canvas has no 2D context');
    });
});

describe('paintRects', () => {
    it('fills each rect in its own colour, in order', () => {
        const ctx = givenAFakeContext();

        paintRects(ctx as unknown as CanvasRenderingContext2D, [
            { x: 0, y: 0, w: 4, h: 2, color: '#111111' },
            { x: 1, y: 1, w: 1, h: 1, color: '#222222' },
        ]);

        expect(ctx.filled).toEqual([
            { x: 0, y: 0, w: 4, h: 2, color: '#111111' },
            { x: 1, y: 1, w: 1, h: 1, color: '#222222' },
        ]);
    });
});
