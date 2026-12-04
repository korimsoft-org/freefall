import { Starfield } from './starfield';
import { PLATFORM_SPEED_3_PER_TICK_UP } from '../test/fixtures/fixtures';

describe('Starfield', () => {
    it('starts with both layers unscrolled', () => {
        const starfield = new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP);

        expect([starfield.far, starfield.near]).toEqual([0, 0]);
    });

    it('moves both layers up, the far layer slower than the near one, both slower than a platform', () => {
        const starfield = new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP);

        starfield.move();

        expect(starfield.far).toBeLessThan(0);
        expect(starfield.near).toBeLessThan(starfield.far);
        expect(starfield.near).toBeGreaterThan(PLATFORM_SPEED_3_PER_TICK_UP);
        expect(starfield.far).toBeCloseTo(-0.6);
        expect(starfield.near).toBeCloseTo(-1.35);
    });

    it('moves the layers in proportion to the platform speed: 0.2 and 0.45 of −6 are −1.2 and −2.7', () => {
        const starfield: Starfield = new Starfield(500, -6);

        starfield.move();

        expect(starfield.far).toBeCloseTo(-1.2);
        expect(starfield.near).toBeCloseTo(-2.7);
    });

    it('wraps each layer around once it has scrolled a whole board height', () => {
        const starfield = new Starfield(500, PLATFORM_SPEED_3_PER_TICK_UP);
        starfield.far = -499.5;
        starfield.near = -499;

        starfield.move();

        // −499.5 − 0.6 = −500.1, which is −0.1 again; −499 − 1.35 = −500.35, which is −0.35
        expect(starfield.far).toBeCloseTo(-0.1);
        expect(starfield.near).toBeCloseTo(-0.35);
    });
});
