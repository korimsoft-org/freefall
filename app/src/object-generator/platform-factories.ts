import { PlatformKind } from '../platform/platform-kind';
import type { PlatformFactory } from '../platform/platform-generator';
import { BasicPlatform } from '../platform/basic-platform/basic-platform';
import { GlassPlatform, type GlassMaterial } from '../platform/glass-platform/glass-platform';

export type PlatformTicks = {
    speed: number,
    basicFriction: number,
    glass: GlassMaterial,
};

export function createPlatformFactories(ticks: PlatformTicks): Record<PlatformKind, PlatformFactory> {
    return {
        [PlatformKind.Basic]: position => new BasicPlatform(position, ticks.speed, ticks.basicFriction),
        [PlatformKind.Glass]: position => new GlassPlatform(position, ticks.speed, ticks.glass),
    };
}
