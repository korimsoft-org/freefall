import { aRect } from './rect';
import type { Point, Rect } from './geometry';

describe('aRect', () => {
    it.each([
        ['wide', { x: 0, y: 0 }, 100, 10, { position: { x: 0, y: 0 }, w: 100, h: 10 }],
        ['tall', { x: 40, y: 250 }, 10, 100, { position: { x: 40, y: 250 }, w: 10, h: 100 }],
    ])('is %s at %j, %d wide and %d high: %j', (_case: string, position: Point, w: number, h: number, rect: Rect) => {
        expect(aRect(position, w, h)).toEqual(rect);
    });
});
