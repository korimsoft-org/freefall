import { rollKind } from './roll-kind';
import { givenRandomNumbers } from '../test/fixtures/fixtures';

const CHANCES: Partial<Record<'a' | 'b', number>> = { a: 0.2, b: 0.3 };

afterEach(() => {
    jest.restoreAllMocks();
});

describe('rollKind', () => {
    it('gives the first kind for a roll under its chance: 0.19 under 0.2', () => {
        givenRandomNumbers(0.19);

        expect(rollKind(CHANCES)).toBe('a');
    });

    it('gives the second kind for a roll in the slice after the first: 0.2 and 0.49 are within 0.2 to 0.2 + 0.3', () => {
        givenRandomNumbers(0.2, 0.49);

        expect([rollKind(CHANCES), rollKind(CHANCES)]).toEqual(['b', 'b']);
    });

    it('gives no kind for a roll past all the chances: 0.5', () => {
        givenRandomNumbers(0.5);

        expect(rollKind(CHANCES)).toBeUndefined();
    });

    it('rolls once for all kinds', () => {
        givenRandomNumbers(0.9);

        rollKind(CHANCES);

        expect(Math.random).toHaveBeenCalledTimes(1);
    });
});
