import type { MotionConfig } from '../game-config/game-config';
import type { SidewaysMotion } from '../ball/sideways';

const MS_PER_SECOND = 1000;

export type TickMotion = {
    platformSpeed: number,
    gravity: number,
    sideways: SidewaysMotion,
};

export function toTickMotion(motion: MotionConfig, tickMs: number): TickMotion {
    const tickSeconds: number = tickMs / MS_PER_SECOND;
    return {
        platformSpeed: -motion.platformRiseSpeed * tickSeconds,
        gravity: motion.gravity * tickSeconds * tickSeconds,
        sideways: {
            topSpeed: motion.sidewaysTopSpeed * tickSeconds,
            acceleration: motion.sidewaysAcceleration * tickSeconds * tickSeconds,
            airFriction: motion.airFriction * tickSeconds * tickSeconds,
        },
    };
}
