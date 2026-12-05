import type { Point } from '../../geometry/geometry';
import type { GlassSpawning, PlatformSpawning, SpawningConfig } from '../../game-config/game-config';
import { GlassPlatform, type GlassMaterial } from '../../platform/glass-platform/glass-platform';

export const NO_GLASS: GlassSpawning = { chance: 0, friction: 0, breakSpeed: 250, breakSlowdown: 0.2, crackMs: 750, items: {} };

export function onlyBasic(basic: PlatformSpawning): SpawningConfig {
    return { basic, glass: NO_GLASS };
}

const GLASS: GlassMaterial = { friction: 0, breakSpeed: 5, breakSlowdown: 0.2, crackTicks: 30 };

export function givenAGlassPlatform(glass: { position: Point, speed: number } & Partial<GlassMaterial>): GlassPlatform {
    return new GlassPlatform(glass.position, glass.speed, { ...GLASS, ...glass });
}
