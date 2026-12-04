import { toTickAcceleration, toTickMotion, type TickMotion } from './tick-motion';
import type { MotionConfig } from '../game-config/game-config';

const MOTION: MotionConfig = { platformRiseSpeed: 150, gravity: 250, sidewaysTopSpeed: 325, sidewaysAcceleration: 3250, airFriction: 2500, minimalUserControlShare: 0.15 };

describe('toTickMotion', () => {
    it('turns 150 px/s rising, 250 px/s² gravity, 325 px/s sideways top speed, 3250 px/s² acceleration and 2500 px/s² air friction into −3, 0.1, 6.5, 1.3 and 1 per 20 ms tick', () => {
        const motion: TickMotion = toTickMotion(MOTION, 20);

        expect(motion.platformSpeed).toBeCloseTo(-3);
        expect(motion.gravity).toBeCloseTo(0.1);
        expect(motion.sideways.topSpeed).toBeCloseTo(6.5);
        expect(motion.sideways.acceleration).toBeCloseTo(1.3);
        expect(motion.sideways.airFriction).toBeCloseTo(1);
    });

    it('scales speeds with the tick and accelerations with its square: at 40 ms ticks, −6, 0.4, 13, 5.2 and 4', () => {
        const motion: TickMotion = toTickMotion(MOTION, 40);

        expect(motion.platformSpeed).toBeCloseTo(-6);
        expect(motion.gravity).toBeCloseTo(0.4);
        expect(motion.sideways.topSpeed).toBeCloseTo(13);
        expect(motion.sideways.acceleration).toBeCloseTo(5.2);
        expect(motion.sideways.airFriction).toBeCloseTo(4);
    });

    it('keeps the minimal user control share of 0.15, a share and not a rate, whatever the tick', () => {
        const motion: TickMotion = toTickMotion(MOTION, 40);

        expect(motion.sideways.minimalUserControlShare).toBe(0.15);
    });
});

describe('toTickAcceleration', () => {
    it('turns 2500 px/s² into 1 px per 20 ms tick squared', () => {
        expect(toTickAcceleration(2500, 20)).toBeCloseTo(1);
    });
});
