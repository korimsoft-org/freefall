import { aHighScore, type HighScore } from './high-score';

describe('aHighScore', () => {
    it.each([
        ['ANA', 500, { name: 'ANA', score: 500 }],
        ['', 0, { name: '', score: 0 }],
    ])('is %j with %d points: %j', (name: string, score: number, highScore: HighScore) => {
        expect(aHighScore(name, score)).toEqual(highScore);
    });
});
