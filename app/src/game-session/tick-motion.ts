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
        gravity: toTickAcceleration(motion.gravity, tickMs),
        sideways: {
            topSpeed: motion.sidewaysTopSpeed * tickSeconds,
            acceleration: toTickAcceleration(motion.sidewaysAcceleration, tickMs),
            airFriction: toTickAcceleration(motion.airFriction, tickMs),
            minimalUserControlShare: motion.minimalUserControlShare,
        },
    };
}

export function toTickAcceleration(perSecondSquared: number, tickMs: number): number {
    const tickSeconds: number = tickMs / MS_PER_SECOND;
    return perSecondSquared * tickSeconds * tickSeconds;
}
