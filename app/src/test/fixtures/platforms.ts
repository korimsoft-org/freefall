import type { Point } from '../../geometry/geometry';
import type { GlassSpawning, PlatformSpawning, SpawningConfig } from '../../game/game-config';
import { GlassPlatform, type GlassMaterial } from '../../platform/glass-platform/glass-platform';
import { PlatformFactory, type PlatformChances } from '../../platform/platform-factory';
import { PLATFORM_SPEED_3_PER_TICK_UP } from './fixtures';

export const NO_GLASS: GlassSpawning = { chance: 0, friction: 0, breakSpeed: 250, breakSlowdown: 0.2, crackMs: 750, items: {} };

export function givenOnlyBasicPlatforms(basic: PlatformSpawning): SpawningConfig {
    return { basic, glass: NO_GLASS };
}

const GLASS: GlassMaterial = { friction: 0, breakSpeed: 5, breakSlowdown: 0.2, crackingDurationTicks: 30 };

export function givenAGlassPlatform(glass: { position: Point, speed: number } & Partial<GlassMaterial>): GlassPlatform {
    return new GlassPlatform(glass.position, glass.speed, { ...GLASS, ...glass });
}

export function givenAPlatformFactory(chances: PlatformChances): PlatformFactory {
    return new PlatformFactory({ chances, speedPerTick: PLATFORM_SPEED_3_PER_TICK_UP, basicFriction: 0, glass: GLASS });
}
