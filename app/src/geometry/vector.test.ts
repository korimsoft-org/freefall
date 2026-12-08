import { aVector, distanceBetween, lengthOf, offset, scale } from './vector';
import type { Point, Vector } from './geometry';
import { aPoint } from './point';

type AcceptedBy<F extends (...args: never[]) => unknown, Args> = Args extends Parameters<F> ? 'accepted' : 'rejected';

describe('aVector', () => {
    it.each([
        ['zero', 0, 0, { x: 0, y: 0 }],
        ['right and down', 20, 40, { x: 20, y: 40 }],
        ['left and up', -6, -6, { x: -6, y: -6 }],
    ])('is %s from the components %d and %d: %j', (_case: string, x: number, y: number, vector: Vector) => {
        expect(aVector(x, y)).toEqual(vector);
    });

    it.each([
        ['nothing between a point and itself', { x: 10, y: 20 }, { x: 10, y: 20 }, { x: 0, y: 0 }],
        ['right and down', { x: 10, y: 20 }, { x: 30, y: 60 }, { x: 20, y: 40 }],
        ['left and up', { x: 30, y: 60 }, { x: 10, y: 20 }, { x: -20, y: -40 }],
    ])('is %s from %j to %j: %j', (_case: string, from: Point, to: Point, vector: Vector) => {
        expect(aVector(from, to)).toEqual(vector);
    });

    it('accepts two components or two points and rejects a mix of them at compile time', () => {
        const components: AcceptedBy<typeof aVector, [number, number]> = 'accepted';
        const ends: AcceptedBy<typeof aVector, [Point, Point]> = 'accepted';
        const componentThenPoint: AcceptedBy<typeof aVector, [number, Point]> = 'rejected';
        const pointThenComponent: AcceptedBy<typeof aVector, [Point, number]> = 'rejected';
        expect([components, ends, componentThenPoint, pointThenComponent]).toEqual(['accepted', 'accepted', 'rejected', 'rejected']);
    });
});

describe('offset', () => {
    it.each([
        ['stays put by a zero vector', aPoint(10, 20), aVector(0, 0), aPoint(10, 20)],
        ['moves right and down', aPoint(10, 20), aVector(20, 40), aPoint(30, 60)],
        ['moves left and up', aPoint(100, 50), aVector(-6, -6), aPoint(94, 44)],
    ])('%s: %j by %j is %j', (_case: string, point: Point, vector: Vector, moved: Point) => {
        expect(offset(point, vector)).toEqual(moved);
    });
});

describe('scale', () => {
    it.each([
        ['stretches', aVector(3, -4), 2, aVector(6, -8)],
        ['shrinks', aVector(3, -4), 0.5, aVector(1.5, -2)],
        ['turns around', aVector(3, -4), -1, aVector(-3, 4)],
    ])('%s %j by %d to %j', (_case: string, vector: Vector, factor: number, scaled: Vector) => {
        expect(scale(vector, factor)).toEqual(scaled);
    });
});

describe('lengthOf', () => {
    it.each([
        [aVector(0, 0), 0],
        [aVector(3, -4), 5],
        [aVector(-6, 8), 10],
    ])('is the length of %j: %d', (vector: Vector, length: number) => {
        expect(lengthOf(vector)).toBe(length);
    });
});

describe('distanceBetween', () => {
    it.each([
        ['nothing between a point and itself', { x: 10, y: 20 }, { x: 10, y: 20 }, 0],
        ['3 right and 4 down', { x: 10, y: 20 }, { x: 13, y: 24 }, 5],
        ['the same backwards', { x: 13, y: 24 }, { x: 10, y: 20 }, 5],
    ])('is %s from %j to %j: %d', (_case: string, from: Point, to: Point, distance: number) => {
        expect(distanceBetween(from, to)).toBe(distance);
    });
});
