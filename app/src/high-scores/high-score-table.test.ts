import { aHighScore, type HighScore } from './high-score';
import { HighScoreTable } from './high-score-table';

const ROWS: HighScore[] = [
    aHighScore('A', 300),
    aHighScore('B', 200),
    aHighScore('C', 100),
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
            const table: HighScoreTable = new HighScoreTable(ROWS).addEntryToHighScores(1, aHighScore('NEW', 250));

            expect(table.entries).toEqual([
                aHighScore('A', 300),
                aHighScore('NEW', 250),
                aHighScore('B', 200),
            ]);
        });

        it('leaves the board it was called on as it was', () => {
            const table: HighScoreTable = new HighScoreTable(ROWS);

            table.addEntryToHighScores(0, aHighScore('NEW', 999));

            expect(table.entries.map((entry: HighScore) => entry.name)).toEqual(['A', 'B', 'C']);
        });
    });
});
