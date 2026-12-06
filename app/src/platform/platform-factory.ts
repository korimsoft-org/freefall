import type { Point } from '../geometry/geometry';
import type { Platform } from './platform';
import { PlatformKind } from './platform-kind';
import { BasicPlatform } from './basic-platform/basic-platform';
import { GlassPlatform, type GlassMaterial } from './glass-platform/glass-platform';
import { kindForRoll } from '../chance/kind-for-roll';

export type PlatformChances = Partial<Record<PlatformKind, number>>;

export type PlatformConfigurationPerTick = {
    chances: PlatformChances,
    speed: number,
    basicFriction: number,
    glass: GlassMaterial,
};

export class PlatformFactory {
    private readonly configuration: PlatformConfigurationPerTick;

    constructor(configuration: PlatformConfigurationPerTick) {
        this.configuration = configuration;
    }

    getRandom(roll: number, position: Point): Platform | undefined {
        const { chances, speed, basicFriction, glass } = this.configuration;
        const kind: PlatformKind | undefined = kindForRoll(roll, chances);
        switch (kind) {
            case PlatformKind.Basic:
                return new BasicPlatform(position, speed, basicFriction);
            case PlatformKind.Glass:
                return new GlassPlatform(position, speed, glass);
            case undefined:
                return undefined;
        }
    }
}
