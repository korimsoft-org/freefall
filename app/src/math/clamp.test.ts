import { clamp } from './clamp';

describe('clamp', () => {
    it.each([
        ['keeps', 5, 5, 'as it is between 0 and 10'],
        ['raises', -3, 0, 'to the minimum of 0'],
        ['lowers', 12, 10, 'to the maximum of 10'],
    ])('%s %d to %d, %s', (_action: string, value: number, clamped: number) => {
        expect(clamp(value, 0, 10)).toBe(clamped);
    });
});
