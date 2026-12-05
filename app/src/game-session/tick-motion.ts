import type { MotionConfig, SpawningConfig } from '../game-config/game-config';
import type { SidewaysMotion } from '../ball/sideways';
import type { PlatformTicks } from '../object-generator/platform-factories';

const MS_PER_SECOND = 1000;

export type TickMotion = {
    platformSpeed: number,
    gravity: number,
    sideways: SidewaysMotion,
};

export function toTickMotion(motion: MotionConfig, tickMs: number): TickMotion {
    return {
        platformSpeed: -toTickSpeed(motion.platformRiseSpeed, tickMs),
        gravity: toTickAcceleration(motion.gravity, tickMs),
        sideways: {
            topSpeed: toTickSpeed(motion.sidewaysTopSpeed, tickMs),
            acceleration: toTickAcceleration(motion.sidewaysAcceleration, tickMs),
            airFriction: toTickAcceleration(motion.airFriction, tickMs),
            minimalUserControlShare: motion.minimalUserControlShare,
        },
    };
}

export function toTickPlatforms(spawning: SpawningConfig, platformSpeed: number, tickMs: number): PlatformTicks {
    const { friction, breakSpeed, breakSlowdown, crackMs } = spawning.glass;
    return {
        speed: platformSpeed,
        basicFriction: toTickAcceleration(spawning.basic.friction, tickMs),
        glass: {
            friction: toTickAcceleration(friction, tickMs),
            breakSpeed: toTickSpeed(breakSpeed, tickMs),
            breakSlowdown,
            crackTicks: Math.ceil(crackMs / tickMs),
        },
    };
}

export function toTickSpeed(perSecond: number, tickMs: number): number {
    return perSecond * tickMs / MS_PER_SECOND;
}

export function toTickAcceleration(perSecondSquared: number, tickMs: number): number {
    const tickSeconds: number = tickMs / MS_PER_SECOND;
    return perSecondSquared * tickSeconds * tickSeconds;
}
