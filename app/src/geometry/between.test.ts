import { getPointBetween, getVectorBetween } from './between';
import type { Point, Vector } from './geometry';

describe('getPointBetween', () => {
    it.each([
        ['the start', { x: 10, y: 20 }, { x: 30, y: 60 }, 0, { x: 10, y: 20 }],
        ['halfway', { x: 10, y: 20 }, { x: 30, y: 60 }, 0.5, { x: 20, y: 40 }],
        ['a quarter of the way up', { x: 0, y: 100 }, { x: 0, y: 92 }, 0.25, { x: 0, y: 98 }],
    ])('is %s from %j to %j at a share of %d: %j', (_case: string, from: Point, to: Point, share: number, between: Point) => {
        expect(getPointBetween(from, to, share)).toEqual(between);
    });
});

describe('getVectorBetween', () => {
    it.each([
        ['nothing between a point and itself', { x: 10, y: 20 }, { x: 10, y: 20 }, { x: 0, y: 0 }],
        ['right and down', { x: 10, y: 20 }, { x: 30, y: 60 }, { x: 20, y: 40 }],
        ['left and up', { x: 30, y: 60 }, { x: 10, y: 20 }, { x: -20, y: -40 }],
    ])('is %s from %j to %j: %j', (_case: string, from: Point, to: Point, vector: Vector) => {
        expect(getVectorBetween(from, to)).toEqual(vector);
    });
});
