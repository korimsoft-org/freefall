import { isBreakable } from './breakable-platform';
import { givenAPlatform } from '../test/fixtures/fixtures';
import { givenAGlassPlatform } from '../test/fixtures/platforms';

describe('isBreakable', () => {
    it('tells a glass platform, which breaks, from a basic one, which does not', () => {
        expect(isBreakable(givenAGlassPlatform({ position: { x: 0, y: 0 }, speed: 0 }))).toBe(true);
        expect(isBreakable(givenAPlatform({ position: { x: 0, y: 0 }, speed: 0 }))).toBe(false);
    });
});
