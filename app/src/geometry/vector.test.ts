import { aVector, offset } from './vector';
import type { Point, Vector } from './geometry';

describe('aVector', () => {
    it.each([
        ['nothing between a point and itself', { x: 10, y: 20 }, { x: 10, y: 20 }, { x: 0, y: 0 }],
        ['right and down', { x: 10, y: 20 }, { x: 30, y: 60 }, { x: 20, y: 40 }],
        ['left and up', { x: 30, y: 60 }, { x: 10, y: 20 }, { x: -20, y: -40 }],
    ])('is %s from %j to %j: %j', (_case: string, from: Point, to: Point, vector: Vector) => {
        expect(aVector(from, to)).toEqual(vector);
    });
});

describe('offset', () => {
    it.each([
        ['stays put by a zero vector', { x: 10, y: 20 }, { x: 0, y: 0 }, { x: 10, y: 20 }],
        ['moves right and down', { x: 10, y: 20 }, { x: 20, y: 40 }, { x: 30, y: 60 }],
        ['moves left and up', { x: 100, y: 50 }, { x: -6, y: -6 }, { x: 94, y: 44 }],
    ])('%s: %j by %j is %j', (_case: string, point: Point, vector: Vector, moved: Point) => {
        expect(offset(point, vector)).toEqual(moved);
    });
});
