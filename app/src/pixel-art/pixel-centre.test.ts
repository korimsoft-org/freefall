import { pixelCentre } from './pixel-centre';
import type { Point } from '../geometry/geometry';

describe('pixelCentre', () => {
    it.each([
        ['the top left pixel', 0, 0, { x: 0.5, y: 0.5 }],
        ['the pixel in column 3, row 7', 3, 7, { x: 3.5, y: 7.5 }],
    ])('is half a pixel in from the corner of %s: %j', (_case: string, x: number, y: number, centre: Point) => {
        expect(pixelCentre(x, y)).toEqual(centre);
    });
});
