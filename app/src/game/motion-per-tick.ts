import type {
  MotionConfig,
  PlatformSpawning,
  SpawningConfig,
} from './game-config';
import type {SidewaysMotion} from '../ball/sideways';
import type {PlatformFactoryConfiguration} from '../platform/platform-factory';
import {PlatformKind} from '../platform/platform-kind';
import type {SolidMaterial} from '../platform/solid-material';

const MS_PER_SECOND = 1000;

export type MotionPerTick = {
  platformSpeed: number;
  gravity: number;
  sideways: SidewaysMotion;
};

export function toMotionPerTick(
  motion: MotionConfig,
  tickLengthMs: number,
): MotionPerTick {
  return {
    platformSpeed: -toSpeedPerTick(motion.platformRiseSpeed, tickLengthMs),
    gravity: toAccelerationPerTick(motion.gravity, tickLengthMs),
    sideways: {
      topSpeed: toSpeedPerTick(motion.sidewaysTopSpeed, tickLengthMs),
      acceleration: toAccelerationPerTick(
        motion.sidewaysAcceleration,
        tickLengthMs,
      ),
      airFriction: toAccelerationPerTick(motion.airFriction, tickLengthMs),
      minimalUserControlShare: motion.minimalUserControlShare,
    },
  };
}

export function toPlatformFactoryConfiguration(
  spawning: SpawningConfig,
  platformSpeed: number,
  tickLengthMs: number,
): PlatformFactoryConfiguration {
  const {basic, glass, sticky, ice} = spawning;
  return {
    chances: {
      [PlatformKind.Basic]: basic.chance,
      [PlatformKind.Glass]: glass.chance,
      [PlatformKind.Sticky]: sticky.chance,
      [PlatformKind.Ice]: ice.chance,
    },
    speedPerTick: platformSpeed,
    basic: toSolidMaterial(basic, tickLengthMs),
    glass: {
      ...toSolidMaterial(glass, tickLengthMs),
      breakSpeed: toSpeedPerTick(glass.breakSpeed, tickLengthMs),
      breakSlowdown: glass.breakSlowdown,
      crackingDurationTicks: Math.ceil(glass.crackMs / tickLengthMs),
    },
    sticky: toSolidMaterial(sticky, tickLengthMs),
    ice: toSolidMaterial(ice, tickLengthMs),
  };
}

function toSolidMaterial(
  {friction, bounce, topSpeedShare, cornerKick}: PlatformSpawning,
  tickLengthMs: number,
): SolidMaterial {
  return {
    friction: toAccelerationPerTick(friction, tickLengthMs),
    bounce,
    topSpeedShare,
    cornerKick: toSpeedPerTick(cornerKick, tickLengthMs),
  };
}

export function toSpeedPerTick(
  perSecond: number,
  tickLengthMs: number,
): number {
  return (perSecond * tickLengthMs) / MS_PER_SECOND;
}

export function toAccelerationPerTick(
  perSecondSquared: number,
  tickLengthMs: number,
): number {
  const tickSeconds: number = tickLengthMs / MS_PER_SECOND;
  return perSecondSquared * tickSeconds * tickSeconds;
}
