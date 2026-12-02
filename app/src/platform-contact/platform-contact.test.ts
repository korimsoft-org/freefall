import { firstContact } from './platform-contact';
import { LEFT, RIGHT } from '../platform/platform';
import { givenAPlatform } from '../test/fixtures/fixtures';

describe('firstContact, for a 100 × 10 px platform at (100, 100) and a ball of radius 10', () => {
    it('is where the ball\'s bottom edge crossed the platform top, over the platform', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });

        const contact = firstContact({ from: { x: 140, y: 80 }, to: { x: 160, y: 100.5 } }, 10, platform);

        expect(contact?.corner).toBeUndefined();
        expect(contact?.position.y).toBe(90);
        expect(contact?.position.x).toBeCloseTo(140 + 20 * (10 / 20.5));
    });

    it('is none while the ball stays above the platform', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });

        expect(firstContact({ from: { x: 150, y: 70 }, to: { x: 150, y: 85 } }, 10, platform)).toBeUndefined();
    });

    it('is none for a ball that started with its bottom edge already below the platform top', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });

        expect(firstContact({ from: { x: 150, y: 95 }, to: { x: 150, y: 115 } }, 10, platform)).toBeUndefined();
    });

    it('is none for a ball falling more than a radius beside the platform', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });

        expect(firstContact({ from: { x: 85, y: 80 }, to: { x: 85, y: 110 } }, 10, platform)).toBeUndefined();
        expect(firstContact({ from: { x: 215, y: 80 }, to: { x: 215, y: 110 } }, 10, platform)).toBeUndefined();
    });

    it.each([
        ['left', 95, { x: 100, side: LEFT }],
        ['right', 205, { x: 200, side: RIGHT }],
    ])('is on the %s corner, one radius from it, for a ball falling past that edge', (_side, x, corner) => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });

        const contact = firstContact({ from: { x, y: 80 }, to: { x, y: 101 } }, 10, platform);

        expect(contact?.corner).toEqual(corner);
        expect(contact?.position.x).toBe(x);
        // 5 px beside the corner, one radius away: √(10² − 5²) above it.
        expect(contact?.position.y).toBeCloseTo(100 - Math.sqrt(75));
    });

    it('is none for a ball moving away from the corner it touches', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 100 }, speed: 0 });

        // (94, 92) is 6 px left of and 8 px above the left corner: exactly one radius from it.
        expect(firstContact({ from: { x: 94, y: 92 }, to: { x: 93.5, y: 92.2 } }, 10, platform)).toBeUndefined();
    });

    it('counts how far the platform rose during the move', () => {
        const platform = givenAPlatform({ position: { x: 100, y: 103 }, speed: -3 });
        platform.move();

        // Against a platform that stayed at 100, the bottom edge would have started below its top.
        const contact = firstContact({ from: { x: 150, y: 90.5 }, to: { x: 150, y: 91 } }, 10, platform);

        expect(contact?.position.y).toBe(90);
    });
});
