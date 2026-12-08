import {kindForRoll} from './kind-for-roll';
import {PlatformKind} from '../platform/platform-kind';

const CHANCES: Partial<Record<PlatformKind, number>> = {
  [PlatformKind.Basic]: 0.2,
  [PlatformKind.Glass]: 0.3,
};

describe('kindForRoll, for a chance of 0.2 of the first kind and 0.3 of the second', () => {
  it.each([
    ['the first kind, under its chance', 0.19, PlatformKind.Basic],
    [
      'the second kind, in the slice from 0.2 to 0.2 + 0.3 after the first',
      0.2,
      PlatformKind.Glass,
    ],
    [
      'the second kind, in the slice from 0.2 to 0.2 + 0.3 after the first',
      0.49,
      PlatformKind.Glass,
    ],
    ['no kind, past all the chances', 0.5, undefined],
  ])(
    'gives %s for a roll of %d: %s',
    (_reason: string, roll: number, kind: PlatformKind | undefined) => {
      expect(kindForRoll(roll, CHANCES)).toBe(kind);
    },
  );
});
