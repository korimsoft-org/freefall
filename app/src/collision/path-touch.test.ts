import {entersCircle} from './path-touch';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import {aPath} from '../geometry/path';

const CENTRE: Point = aPoint(100, 100);

describe('entersCircle, for a circle of radius 10 around (100, 100)', () => {
  it.each([
    [
      'returns 0.5 for a path from (100, 70) to (100, 110), which reaches the radius at (100, 90), halfway along it',
      aPoint(100, 70),
      aPoint(100, 110),
      expect.closeTo(0.5),
    ],
    [
      'returns undefined, no touch, for a path from (120, 70) to (120, 130), which passes 20 px beside the centre, outside the radius',
      aPoint(120, 70),
      aPoint(120, 130),
      undefined,
    ],
    [
      'returns undefined, no touch, for a path from (100, 50) to (100, 80), which ends 10 px short of the radius',
      aPoint(100, 50),
      aPoint(100, 80),
      undefined,
    ],
    [
      'returns 0, the start of the path, for a path from (100, 90), on the radius, inwards to (100, 95)',
      aPoint(100, 90),
      aPoint(100, 95),
      0,
    ],
    [
      'returns 0, the start of the path, for a path from (100, 89.9999999999999), a rounding error outside the radius, inwards to (100, 95)',
      aPoint(100, 89.9999999999999),
      aPoint(100, 95),
      0,
    ],
    [
      'returns undefined, no touch, for a path from (100, 90), on the radius, outwards to (100, 80)',
      aPoint(100, 90),
      aPoint(100, 80),
      undefined,
    ],
  ])('%s', (_description: string, from: Point, to: Point, share: unknown) => {
    expect(entersCircle(aPath(from, to), CENTRE, 10)).toEqual(share);
  });
});
