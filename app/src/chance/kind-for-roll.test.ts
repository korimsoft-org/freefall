import { kindForRoll } from './kind-for-roll';
import { PlatformKind } from '../platform/platform-kind';

const CHANCES: Partial<Record<PlatformKind, number>> = { [PlatformKind.Basic]: 0.2, [PlatformKind.Glass]: 0.3 };

describe('kindForRoll', () => {
    it('gives the first kind for a roll under its chance: 0.19 under 0.2', () => {
        expect(kindForRoll(0.19, CHANCES)).toBe(PlatformKind.Basic);
    });

    it('gives the second kind for a roll in the slice after the first: 0.2 and 0.49 are within 0.2 to 0.2 + 0.3', () => {
        expect([kindForRoll(0.2, CHANCES), kindForRoll(0.49, CHANCES)]).toEqual([PlatformKind.Glass, PlatformKind.Glass]);
    });

    it('gives no kind for a roll past all the chances: 0.5', () => {
        expect(kindForRoll(0.5, CHANCES)).toBeUndefined();
    });
});
