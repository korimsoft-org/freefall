import type { HighScore } from './high-score';
import { HighScoreTable } from './high-score-table';

const ROWS: HighScore[] = [
    { name: 'A', score: 300 },
    { name: 'B', score: 200 },
    { name: 'C', score: 100 },
];

describe('HighScoreTable', () => {
    describe('findRankOfScore', () => {
        it.each([
            ['above the best', 301, 0],
            ['between the first and the second', 250, 1],
            ['just above the lowest', 101, 2],
        ])('gives the place a score %s takes', (_, score, rank) => {
            expect(new HighScoreTable(ROWS).findRankOfScore(score)).toBe(rank);
        });

        it('puts a score equal to one on the board below it, so the older entry keeps its place', () => {
            expect(new HighScoreTable(ROWS).findRankOfScore(200)).toBe(2);
        });

        it.each([100, 0])('gives no place to %d, not above the lowest of 100', (score) => {
            expect(new HighScoreTable(ROWS).findRankOfScore(score)).toBeUndefined();
        });
    });

    describe('addEntryToHighScores', () => {
        it('inserts the entry at its rank and drops the lowest, keeping the length of the board', () => {
            const table: HighScoreTable = new HighScoreTable(ROWS).addEntryToHighScores(1, { name: 'NEW', score: 250 });

            expect(table.entries).toEqual([
                { name: 'A', score: 300 },
                { name: 'NEW', score: 250 },
                { name: 'B', score: 200 },
            ]);
        });

        it('leaves the board it was called on as it was', () => {
            const table: HighScoreTable = new HighScoreTable(ROWS);

            table.addEntryToHighScores(0, { name: 'NEW', score: 999 });

            expect(table.entries.map((entry: HighScore) => entry.name)).toEqual(['A', 'B', 'C']);
        });
    });
});
