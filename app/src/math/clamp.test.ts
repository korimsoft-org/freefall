import { clamp } from './clamp';

describe('clamp', () => {
    it('keeps 5 as it is between 0 and 10', () => {
        expect(clamp(5, 0, 10)).toBe(5);
    });

    it('raises −3 to the minimum of 0', () => {
        expect(clamp(-3, 0, 10)).toBe(0);
    });

    it('lowers 12 to the maximum of 10', () => {
        expect(clamp(12, 0, 10)).toBe(10);
    });
});
