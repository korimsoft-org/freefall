import {shareOffTheTop} from './off-the-top';

describe('shareOffTheTop', () => {
  it.each([
    {top: 20, share: 0},
    {top: 0, share: 0},
    {top: -5, share: 0.5},
    {top: -10, share: 1},
    {top: -15, share: 1},
  ])(
    'gives $share for a thing 10 px tall with its top at $top',
    ({top, share}: {top: number; share: number}) => {
      expect(shareOffTheTop(top, 10)).toBe(share);
    },
  );
});
