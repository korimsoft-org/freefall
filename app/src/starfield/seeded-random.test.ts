import { seededRandom } from './seeded-random';

function first(count: number, random: () => number): number[] {
    return Array.from({ length: count }, () => random());
}

describe('seededRandom', () => {
    it('gives the same numbers for the same seed', () => {
        expect(first(20, seededRandom(7))).toEqual(first(20, seededRandom(7)));
    });

    it('gives other numbers for another seed', () => {
        expect(first(20, seededRandom(4111))).not.toEqual(first(20, seededRandom(7)));
    });

    it('gives numbers between 0 and 1', () => {
        const numbers = first(1000, seededRandom(7));

        expect(numbers.every(n => 0 < n && n < 1)).toBe(true);
    });
});
