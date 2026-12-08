import { aSize } from './size';
import type { Size } from './geometry';

describe('aSize', () => {
    it.each([
        ['wide', 300, 20, { width: 300, height: 20 }],
        ['tall', 20, 500, { width: 20, height: 500 }],
    ])('is %s from the width %d and the height %d: %j', (_case: string, width: number, height: number, size: Size) => {
        expect(aSize(width, height)).toEqual(size);
    });
});
