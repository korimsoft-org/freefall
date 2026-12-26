import type {Point} from 'korimsoft-korimath';
import type {
  GlassSpawning,
  PlatformSpawning,
  SpawningConfig,
} from '../../game/game-config';
import {
  GlassPlatform,
  type GlassMaterial,
} from '../../platform/glass-platform/glass-platform';
import {
  PlatformFactory,
  type PlatformChances,
} from '../../platform/platform-factory';
import {StickyPlatform} from '../../platform/sticky-platform/sticky-platform';
import {IcePlatform} from '../../platform/ice-platform/ice-platform';
import type {SolidMaterial} from '../../platform/solid-material';
import {HALF_PIXEL_CORNER_KICK, QUARTER_BOUNCE} from './fixtures';

export const NO_GLASS: GlassSpawning = {
  chance: 0,
  friction: 0,
  bounce: QUARTER_BOUNCE,
  topSpeedShare: 1,
  cornerKick: 25,
  breakSpeed: 250,
  breakSlowdown: 0.2,
  crackMs: 750,
  items: {},
};

export const NO_STICKY: PlatformSpawning = {
  chance: 0,
  friction: 1500,
  bounce: 0,
  topSpeedShare: 0.4,
  cornerKick: 5,
  items: {},
};

export const NO_ICE: PlatformSpawning = {
  chance: 0,
  friction: -2400,
  bounce: QUARTER_BOUNCE,
  topSpeedShare: 1,
  cornerKick: 25,
  items: {},
};

export function givenOnlyBasicPlatforms(
  basic: PlatformSpawning,
): SpawningConfig {
  return {basic, glass: NO_GLASS, sticky: NO_STICKY, ice: NO_ICE};
}

const GLASS: GlassMaterial = {
  friction: 0,
  bounce: QUARTER_BOUNCE,
  topSpeedShare: 1,
  cornerKick: HALF_PIXEL_CORNER_KICK,
  breakSpeed: 5,
  breakSlowdown: 0.2,
  crackingDurationTicks: 30,
};

const BASIC: SolidMaterial = {
  friction: 0,
  bounce: QUARTER_BOUNCE,
  topSpeedShare: 1,
  cornerKick: HALF_PIXEL_CORNER_KICK,
};
const STICKY: SolidMaterial = {
  friction: 0.6,
  bounce: 0,
  topSpeedShare: 0.4,
  cornerKick: 0.1,
};

const ICE: SolidMaterial = {
  friction: -0.96,
  bounce: QUARTER_BOUNCE,
  topSpeedShare: 1,
  cornerKick: HALF_PIXEL_CORNER_KICK,
};

export function givenAStickyPlatform(
  sticky: {position: Point; speed: number} & Partial<SolidMaterial>,
): StickyPlatform {
  return new StickyPlatform(sticky.position, sticky.speed, {
    ...STICKY,
    ...sticky,
  });
}

export function givenAnIcePlatform(
  ice: {position: Point; speed: number} & Partial<SolidMaterial>,
): IcePlatform {
  return new IcePlatform(ice.position, ice.speed, {...ICE, ...ice});
}

export function givenAGlassPlatform(
  glass: {position: Point; speed: number} & Partial<GlassMaterial>,
): GlassPlatform {
  return new GlassPlatform(glass.position, glass.speed, {...GLASS, ...glass});
}

export function givenAPlatformFactory(
  chances: PlatformChances,
  speedPerTick: number,
): PlatformFactory {
  return new PlatformFactory({
    chances,
    speedPerTick,
    basic: BASIC,
    glass: GLASS,
    sticky: STICKY,
    ice: ICE,
  });
}
