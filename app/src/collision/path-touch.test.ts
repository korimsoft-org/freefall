import { entersCircle, pointAt } from './path-touch';

const CENTRE = { x: 100, y: 100 };

describe('entersCircle, for a circle of radius 10 around (100, 100)', () => {
    it('is how far along the path it first comes within the radius', () => {
        expect(entersCircle({ from: { x: 100, y: 70 }, to: { x: 100, y: 110 } }, CENTRE, 10)).toBeCloseTo(0.5);
    });

    it('is none for a path that passes beside the circle', () => {
        expect(entersCircle({ from: { x: 120, y: 70 }, to: { x: 120, y: 130 } }, CENTRE, 10)).toBeUndefined();
    });

    it('is none for a path that ends before the circle', () => {
        expect(entersCircle({ from: { x: 100, y: 50 }, to: { x: 100, y: 80 } }, CENTRE, 10)).toBeUndefined();
    });

    it('is at the start for a path that starts touching and goes in', () => {
        expect(entersCircle({ from: { x: 100, y: 90 }, to: { x: 100, y: 95 } }, CENTRE, 10)).toBe(0);
    });

    it('is none for a path that starts touching and goes away', () => {
        expect(entersCircle({ from: { x: 100, y: 90 }, to: { x: 100, y: 80 } }, CENTRE, 10)).toBeUndefined();
    });
});

describe('pointAt', () => {
    it('is the point that far along the path', () => {
        expect(pointAt({ from: { x: 0, y: 0 }, to: { x: 40, y: 20 } }, 0.25)).toEqual({ x: 10, y: 5 });
    });
});
