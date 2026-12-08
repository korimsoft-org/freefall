import {getPointBetween} from './between';
import type {Point} from './geometry';
import {aPoint} from './point';

describe('getPointBetween', () => {
  it.each([
    ['the start', aPoint(10, 20), aPoint(30, 60), 0, aPoint(10, 20)],
    ['halfway', aPoint(10, 20), aPoint(30, 60), 0.5, aPoint(20, 40)],
    [
      'a quarter of the way up',
      aPoint(0, 100),
      aPoint(0, 92),
      0.25,
      aPoint(0, 98),
    ],
  ])(
    'is %s from %j to %j at a share of %d: %j',
    (_case: string, from: Point, to: Point, share: number, between: Point) => {
      expect(getPointBetween(from, to, share)).toEqual(between);
    },
  );
});
