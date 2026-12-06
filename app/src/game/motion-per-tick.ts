import type { MotionConfig, SpawningConfig } from './game-config';
import type { SidewaysMotion } from '../ball/sideways';
import type { PlatformFactoryConfiguration } from '../platform/platform-factory';
import { PlatformKind } from '../platform/platform-kind';

const MS_PER_SECOND = 1000;

export type MotionPerTick = {
    platformSpeed: number,
    gravity: number,
    sideways: SidewaysMotion,
};

export function toMotionPerTick(motion: MotionConfig, tickLengthMs: number): MotionPerTick {
    return {
        platformSpeed: -toSpeedPerTick(motion.platformRiseSpeed, tickLengthMs),
        gravity: toAccelerationPerTick(motion.gravity, tickLengthMs),
        sideways: {
            topSpeed: toSpeedPerTick(motion.sidewaysTopSpeed, tickLengthMs),
            acceleration: toAccelerationPerTick(motion.sidewaysAcceleration, tickLengthMs),
            airFriction: toAccelerationPerTick(motion.airFriction, tickLengthMs),
            minimalUserControlShare: motion.minimalUserControlShare,
        },
    };
}

export function toPlatformFactoryConfiguration(spawning: SpawningConfig, platformSpeed: number, tickLengthMs: number): PlatformFactoryConfiguration {
    const { friction, breakSpeed, breakSlowdown, crackMs } = spawning.glass;
    return {
        chances: { [PlatformKind.Basic]: spawning.basic.chance, [PlatformKind.Glass]: spawning.glass.chance },
        speedPerTick: platformSpeed,
        basicFriction: toAccelerationPerTick(spawning.basic.friction, tickLengthMs),
        glass: {
            friction: toAccelerationPerTick(friction, tickLengthMs),
            breakSpeed: toSpeedPerTick(breakSpeed, tickLengthMs),
            breakSlowdown,
            crackingDurationTicks: Math.ceil(crackMs / tickLengthMs),
        },
    };
}

export function toSpeedPerTick(perSecond: number, tickLengthMs: number): number {
    return perSecond * tickLengthMs / MS_PER_SECOND;
}

export function toAccelerationPerTick(perSecondSquared: number, tickLengthMs: number): number {
    const tickSeconds: number = tickLengthMs / MS_PER_SECOND;
    return perSecondSquared * tickSeconds * tickSeconds;
}
