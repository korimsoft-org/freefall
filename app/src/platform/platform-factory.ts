import type { Point } from '../geometry/geometry';
import type { Platform } from './platform';
import { PlatformKind } from './platform-kind';
import { BasicPlatform } from './basic-platform/basic-platform';
import { GlassPlatform, type GlassMaterial } from './glass-platform/glass-platform';
import { kindForRoll } from '../chance/kind-for-roll';

export type PlatformChances = Partial<Record<PlatformKind, number>>;

export type PlatformFactoryConfiguration = {
    chances: PlatformChances,
    speedPerTick: number,
    basicFriction: number,
    glass: GlassMaterial,
};

export class PlatformFactory {
    private readonly configuration: PlatformFactoryConfiguration;

    constructor(configuration: PlatformFactoryConfiguration) {
        this.configuration = configuration;
    }

    getPlatform(roll: number, position: Point): Platform | undefined {
        const { chances, speedPerTick, basicFriction, glass } = this.configuration;
        const kind: PlatformKind | undefined = kindForRoll(roll, chances);
        switch (kind) {
            case PlatformKind.Basic:
                return new BasicPlatform(position, speedPerTick, basicFriction);
            case PlatformKind.Glass:
                return new GlassPlatform(position, speedPerTick, glass);
            case undefined:
                return undefined;
        }
    }
}
