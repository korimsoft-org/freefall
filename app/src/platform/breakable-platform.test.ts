import {isBreakable} from './breakable-platform';
import {givenAPlatform} from '../test/fixtures/fixtures';
import {givenAGlassPlatform} from '../test/fixtures/platforms';
import {aPoint} from 'korimsoft-korimath';

describe('isBreakable', () => {
  it('tells a glass platform, which breaks, from a basic one, which does not', () => {
    expect(
      isBreakable(givenAGlassPlatform({position: aPoint(0, 0), speed: 0})),
    ).toBe(true);
    expect(
      isBreakable(givenAPlatform({position: aPoint(0, 0), speed: 0})),
    ).toBe(false);
  });
});
