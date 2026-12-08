import {shatters} from './shattering-fall';

describe('shatters', () => {
  it.each([
    [
      'falls short of it, at 2.9 px a move onto a platform rising 3: 5.9 against it',
      2.9,
      false,
    ],
    [
      'reaches it, at 3 px a move onto a platform rising 3: 6 against it',
      3,
      true,
    ],
    [
      'passes it, at 4 px a move onto a platform rising 3: 7 against it',
      4,
      true,
    ],
  ])(
    'measures the fall against a break speed of 6 px a move: %s',
    (_description: string, fallSpeed: number, expected: boolean) => {
      expect(shatters(fallSpeed, -3, 6)).toBe(expected);
    },
  );
});
