import type { HighScore } from './high-score';
import { HIGH_SCORES_STORAGE_KEY, loadHighScores, saveHighScores } from './high-score-store';

const DEFAULTS: HighScore[] = [
    { name: 'A', score: 200 },
    { name: 'B', score: 100 },
];

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    jest.restoreAllMocks();
});

describe('loadHighScores', () => {
    it('gives the defaults when nothing is saved', () => {
        expect(loadHighScores(DEFAULTS)).toBe(DEFAULTS);
    });

    it('gives the board that was saved', () => {
        const saved: HighScore[] = [{ name: 'NEW', score: 300 }, { name: 'A', score: 200 }];
        saveHighScores(saved);

        expect(loadHighScores(DEFAULTS)).toEqual(saved);
    });

    it.each([
        ['text that is not JSON', '{'],
        ['something that is not a list', '{"name": "A", "score": 1}'],
        ['a list of another length than the defaults', '[{"name": "A", "score": 1}]'],
        ['an entry without a name', '[{"score": 2}, {"name": "B", "score": 1}]'],
        ['a score that is not a number', '[{"name": "A", "score": "2"}, {"name": "B", "score": 1}]'],
        ['an entry that is null', '[null, {"name": "B", "score": 1}]'],
    ])('gives the defaults for %s', (_, stored) => {
        localStorage.setItem(HIGH_SCORES_STORAGE_KEY, stored);

        expect(loadHighScores(DEFAULTS)).toBe(DEFAULTS);
    });

    it('gives the defaults when the storage refuses to be read', () => {
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('Storage is off', 'SecurityError');
        });

        expect(loadHighScores(DEFAULTS)).toBe(DEFAULTS);
    });
});

describe('saveHighScores', () => {
    it('goes on without saving when the storage refuses to be written', () => {
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Storage is full', 'QuotaExceededError');
        });

        expect(() => saveHighScores(DEFAULTS)).not.toThrow();
    });
});
