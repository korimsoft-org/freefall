import { aHighScore, type HighScore } from './high-score';
import { HIGH_SCORES_STORAGE_KEY, loadHighScores, saveHighScores } from './high-score-store';
import { HighScoreTable } from './high-score-table';

const DEFAULTS: HighScore[] = [
    aHighScore('A', 200),
    aHighScore('B', 100),
];

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    jest.restoreAllMocks();
});

describe('loadHighScores', () => {
    it('gives the defaults when nothing is saved', () => {
        expect(loadHighScores(DEFAULTS).entries).toEqual(DEFAULTS);
    });

    it('gives the board that was saved', () => {
        const saved: HighScore[] = [aHighScore('NEW', 300), aHighScore('A', 200)];
        saveHighScores(new HighScoreTable(saved));

        expect(loadHighScores(DEFAULTS).entries).toEqual(saved);
    });

    it('sorts a saved board that is out of order, highest score first', () => {
        saveHighScores(new HighScoreTable([aHighScore('LOW', 150), aHighScore('HIGH', 250)]));

        expect(loadHighScores(DEFAULTS).entries).toEqual([aHighScore('HIGH', 250), aHighScore('LOW', 150)]);
    });

    it('keeps the best of a saved board longer than the defaults, cut to their length', () => {
        saveHighScores(new HighScoreTable([aHighScore('X', 50), aHighScore('Y', 400), aHighScore('Z', 300)]));

        expect(loadHighScores(DEFAULTS).entries).toEqual([aHighScore('Y', 400), aHighScore('Z', 300)]);
    });

    it('fills a saved board shorter than the defaults with the defaults of the places it lacks, sorted in', () => {
        const defaults: HighScore[] = [...DEFAULTS, aHighScore('C', 50)];
        saveHighScores(new HighScoreTable([aHighScore('Y', 400), aHighScore('Z', 30)]));

        expect(loadHighScores(defaults).entries).toEqual([
            aHighScore('Y', 400),
            aHighScore('C', 50),
            aHighScore('Z', 30),
        ]);
    });

    it('keeps the saved order of equal scores, so the older entry stays above', () => {
        saveHighScores(new HighScoreTable([aHighScore('OLD', 200), aHighScore('NEW', 200)]));

        expect(loadHighScores(DEFAULTS).entries.map((entry: HighScore) => entry.name)).toEqual(['OLD', 'NEW']);
    });

    it.each([
        ['text that is not JSON', '{'],
        ['something that is not a list', '{"name": "A", "score": 1}'],
        ['an entry without a name', '[{"score": 2}, {"name": "B", "score": 1}]'],
        ['a score that is not a number', '[{"name": "A", "score": "2"}, {"name": "B", "score": 1}]'],
        ['an entry that is null', '[null, {"name": "B", "score": 1}]'],
    ])('gives the defaults for %s', (_, stored) => {
        localStorage.setItem(HIGH_SCORES_STORAGE_KEY, stored);

        expect(loadHighScores(DEFAULTS).entries).toEqual(DEFAULTS);
    });

    it('gives the defaults when the storage refuses to be read', () => {
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('Storage is off', 'SecurityError');
        });

        expect(loadHighScores(DEFAULTS).entries).toEqual(DEFAULTS);
    });
});

describe('saveHighScores', () => {
    it('goes on without saving when the storage refuses to be written', () => {
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Storage is full', 'QuotaExceededError');
        });

        expect(() => saveHighScores(new HighScoreTable(DEFAULTS))).not.toThrow();
    });
});
