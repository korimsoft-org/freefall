import { entersCircle } from './path-touch';
import type { Point } from '../geometry/geometry';

const CENTRE: Point = { x: 100, y: 100 };

describe('entersCircle, for a circle of radius 10 around (100, 100)', () => {
    it.each([
        ['returns 0.5 for a path from (100, 70) to (100, 110), which reaches the radius at (100, 90), halfway along it', { x: 100, y: 70 }, { x: 100, y: 110 }, expect.closeTo(0.5)],
        ['returns undefined, no touch, for a path from (120, 70) to (120, 130), which passes 20 px beside the centre, outside the radius', { x: 120, y: 70 }, { x: 120, y: 130 }, undefined],
        ['returns undefined, no touch, for a path from (100, 50) to (100, 80), which ends 10 px short of the radius', { x: 100, y: 50 }, { x: 100, y: 80 }, undefined],
        ['returns 0, the start of the path, for a path from (100, 90), on the radius, inwards to (100, 95)', { x: 100, y: 90 }, { x: 100, y: 95 }, 0],
        ['returns undefined, no touch, for a path from (100, 90), on the radius, outwards to (100, 80)', { x: 100, y: 90 }, { x: 100, y: 80 }, undefined],
    ])('%s', (_description: string, from: Point, to: Point, share: unknown) => {
        expect(entersCircle({ from, to }, CENTRE, 10)).toEqual(share);
    });
});
