import { FAR_STAR_SPEED, NEAR_STAR_SPEED, Starfield } from './starfield';
import { PLATFORM_SPEED } from '../platform/platform';

describe('Starfield', () => {
    it('starts with both layers unscrolled', () => {
        const starfield = new Starfield(500);

        expect([starfield.far, starfield.near]).toEqual([0, 0]);
    });

    it('moves both layers up, the far layer slower than the near one, both slower than a platform', () => {
        const starfield = new Starfield(500);

        starfield.move();

        expect(starfield.far).toBeLessThan(0);
        expect(starfield.near).toBeLessThan(starfield.far);
        expect(starfield.near).toBeGreaterThan(PLATFORM_SPEED);
        expect(starfield.far).toBeCloseTo(FAR_STAR_SPEED);
        expect(starfield.near).toBeCloseTo(NEAR_STAR_SPEED);
    });

    it('wraps each layer around once it has scrolled a whole board height', () => {
        const starfield = new Starfield(500);
        starfield.far = -499.5;
        starfield.near = -499;

        starfield.move();

        // −499.5 − 0.6 = −500.1, which is −0.1 again; −499 − 1.35 = −500.35, which is −0.35
        expect(starfield.far).toBeCloseTo(-0.1);
        expect(starfield.near).toBeCloseTo(-0.35);
    });
});
