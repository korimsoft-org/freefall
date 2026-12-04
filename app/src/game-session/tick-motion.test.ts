import { toTickMotion, type TickMotion } from './tick-motion';

describe('toTickMotion', () => {
    it('turns 150 px/s rising, 250 px/s² gravity and 250 px/s sideways into −3, 0.1 and 5 px per 20 ms tick', () => {
        const motion: TickMotion = toTickMotion({ platformRiseSpeed: 150, gravity: 250, sidewaysSpeed: 250 }, 20);

        expect(motion.platformSpeed).toBeCloseTo(-3);
        expect(motion.gravity).toBeCloseTo(0.1);
        expect(motion.sidewaysSpeed).toBeCloseTo(5);
    });

    it('scales speeds with the tick and gravity with its square: at 40 ms ticks, −6, 0.4 and 10', () => {
        const motion: TickMotion = toTickMotion({ platformRiseSpeed: 150, gravity: 250, sidewaysSpeed: 250 }, 40);

        expect(motion.platformSpeed).toBeCloseTo(-6);
        expect(motion.gravity).toBeCloseTo(0.4);
        expect(motion.sidewaysSpeed).toBeCloseTo(10);
    });
});
