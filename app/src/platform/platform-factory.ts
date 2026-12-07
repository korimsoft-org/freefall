import type { Point } from '../geometry/geometry';
import type { Platform } from './platform';
import { PlatformKind } from './platform-kind';
import { BasicPlatform } from './basic-platform/basic-platform';
import { GlassPlatform, type GlassMaterial } from './glass-platform/glass-platform';
import { StickyPlatform } from './sticky-platform/sticky-platform';
import type { SolidMaterial } from './solid-material';
import { kindForRoll } from '../chance/kind-for-roll';

export type PlatformChances = Partial<Record<PlatformKind, number>>;

export type PlatformFactoryConfiguration = {
    chances: PlatformChances,
    speedPerTick: number,
    basic: SolidMaterial,
    glass: GlassMaterial,
    sticky: SolidMaterial,
};

export class PlatformFactory {
    private readonly configuration: PlatformFactoryConfiguration;

    constructor(configuration: PlatformFactoryConfiguration) {
        this.configuration = configuration;
    }

    getPlatform(roll: number, position: Point): Platform | undefined {
        const { chances, speedPerTick, basic, glass, sticky } = this.configuration;
        const kind: PlatformKind | undefined = kindForRoll(roll, chances);
        switch (kind) {
            case PlatformKind.Basic:
                return new BasicPlatform(position, speedPerTick, basic);
            case PlatformKind.Glass:
                return new GlassPlatform(position, speedPerTick, glass);
            case PlatformKind.Sticky:
                return new StickyPlatform(position, speedPerTick, sticky);
            case undefined:
                return undefined;
        }
    }
}
