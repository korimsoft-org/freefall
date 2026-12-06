import type { HighScore } from './high-score';
import { rankOf, withEntry } from './high-score-table';

const TABLE: HighScore[] = [
    { name: 'A', score: 300 },
    { name: 'B', score: 200 },
    { name: 'C', score: 100 },
];

describe('rankOf', () => {
    it.each([
        ['above the best', 301, 0],
        ['between the first and the second', 250, 1],
        ['just above the lowest', 101, 2],
    ])('gives the place a score %s takes', (_, score, rank) => {
        expect(rankOf(TABLE, score)).toBe(rank);
    });

    it('puts a score equal to one on the board below it, so the older entry keeps its place', () => {
        expect(rankOf(TABLE, 200)).toBe(2);
    });

    it.each([100, 0])('gives no place to %d, not above the lowest of 100', (score) => {
        expect(rankOf(TABLE, score)).toBeUndefined();
    });
});

describe('withEntry', () => {
    it('inserts the entry at its rank and drops the lowest, keeping the length of the board', () => {
        const table: HighScore[] = withEntry(TABLE, 1, { name: 'NEW', score: 250 });

        expect(table).toEqual([
            { name: 'A', score: 300 },
            { name: 'NEW', score: 250 },
            { name: 'B', score: 200 },
        ]);
    });

    it('leaves the board it was given as it was', () => {
        withEntry(TABLE, 0, { name: 'NEW', score: 999 });

        expect(TABLE.map((entry: HighScore) => entry.name)).toEqual(['A', 'B', 'C']);
    });
});
