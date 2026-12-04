import { nextSidewaysSpeed, Steering, type SidewaysMotion } from './sideways';

const MOTION: SidewaysMotion = { topSpeed: 6.5, acceleration: 1.3, airFriction: 1.3 };
const NO_PLATFORM = 0;

function speedsOver(moves: number, from: number, steering: Steering, platformFriction: number): number[] {
    const speeds: number[] = [];
    let speed: number = from;
    for (let move = 0; move < moves; move++) {
        speed = nextSidewaysSpeed(speed, steering, platformFriction, MOTION);
        speeds.push(speed);
    }
    return speeds;
}

function expectCloseTo(actual: number[], expected: number[]): void {
    expect(actual).toHaveLength(expected.length);
    actual.forEach((value, i) => expect(value).toBeCloseTo(expected[i]));
}

describe('nextSidewaysSpeed', () => {
    it('speeds up by the acceleration, 1.3 a move, up to the top speed of 6.5 and no further', () => {
        expectCloseTo(speedsOver(6, 0, Steering.Right, NO_PLATFORM), [1.3, 2.6, 3.9, 5.2, 6.5, 6.5]);
        expectCloseTo(speedsOver(6, 0, Steering.Left, NO_PLATFORM), [-1.3, -2.6, -3.9, -5.2, -6.5, -6.5]);
    });

    it('slows by the air friction, 1.3 a move, when not steered, and stays at 0 without turning back', () => {
        expectCloseTo(speedsOver(6, 6.5, Steering.None, NO_PLATFORM), [5.2, 3.9, 2.6, 1.3, 0, 0]);
        expectCloseTo(speedsOver(3, -2, Steering.None, NO_PLATFORM), [-0.7, 0, 0]);
    });

    it('turns by the acceleration and the air friction together, 2.6 a move, when steered against its motion', () => {
        expectCloseTo(speedsOver(4, 6.5, Steering.Left, NO_PLATFORM), [3.9, 1.3, -1.3, -2.6]);
    });

    it('gains 0.8 a move on a sticky platform of friction 0.5 (1.3 − 0.5), yet reaches the same top speed', () => {
        expectCloseTo(speedsOver(9, 0, Steering.Right, 0.5), [0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6, 6.4, 6.5]);
    });

    it('brakes 1.8 a move on a sticky platform of friction 0.5 (1.3 + 0.5)', () => {
        expectCloseTo(speedsOver(4, 6.5, Steering.None, 0.5), [4.7, 2.9, 1.1, 0]);
    });

    it('gains 1.9 a move and brakes only 0.7 on a slippery platform of friction −0.6', () => {
        expectCloseTo(speedsOver(4, 0, Steering.Right, -0.6), [1.9, 3.8, 5.7, 6.5]);
        expectCloseTo(speedsOver(2, 6.5, Steering.None, -0.6), [5.8, 5.1]);
    });

    it('still brakes 0.195 a move, 15 % of the air friction, on a platform so slippery (−2) that it would push the ball on', () => {
        expectCloseTo(speedsOver(2, 1, Steering.None, -2), [0.805, 0.61]);
    });

    it('still gains 0.195 a move, 15 % of the acceleration, on a platform so sticky (3) that it would hold the ball', () => {
        expectCloseTo(speedsOver(2, 0, Steering.Right, 3), [0.195, 0.39]);
    });

    it('never turns faster than the top speed, however sticky the platform', () => {
        expectCloseTo(speedsOver(1, 0.5, Steering.Left, 20), [-6.5]);
    });
});
