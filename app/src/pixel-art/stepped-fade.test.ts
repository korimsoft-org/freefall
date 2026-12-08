import { steppedFade } from './stepped-fade';

describe('steppedFade', () => {
    it.each([
        [0, 1],
        [4, 1],
        [5, 0.75],
        [9, 0.75],
        [10, 0.5],
        [15, 0.25],
        [19, 0.25],
    ])('at age %p of a 20-tick life gives the alpha %p, one step down every 5 ticks', (age: number, alpha: number) => {
        expect(steppedFade(age, 20)).toBe(alpha);
    });
});
