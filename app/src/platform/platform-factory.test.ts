import { PlatformFactory, type PlatformFactoryConfiguration } from './platform-factory';
import type { Platform } from './platform';
import { PlatformKind } from './platform-kind';
import { BasicPlatform } from './basic-platform/basic-platform';
import { GlassPlatform } from './glass-platform/glass-platform';

const BASIC_0_45_GLASS_0_05: PlatformFactoryConfiguration = {
    chances: { [PlatformKind.Basic]: 0.45, [PlatformKind.Glass]: 0.05 },
    speedPerTick: -3,
    basicFriction: 0.5,
    glass: { friction: -0.2, breakSpeed: 5, breakSlowdown: 0.2, crackingDurationTicks: 38 },
};

describe('PlatformFactory', () => {
    const factory: PlatformFactory = new PlatformFactory(BASIC_0_45_GLASS_0_05);

    it('makes a basic platform where it is asked, with the speed and the basic friction, for a roll of 0.44, under 0.45', () => {
        const platform: Platform | undefined = factory.getPlatform(0.44, { x: 40, y: 500 });

        expect(platform).toBeInstanceOf(BasicPlatform);
        expect(platform).toMatchObject({ kind: PlatformKind.Basic, position: { x: 40, y: 500 }, speed: -3, friction: 0.5 });
    });

    it('makes a glass platform where it is asked, with the speed and the glass friction, break speed and slowdown, for a roll of 0.46, between 0.45 and 0.45 + 0.05', () => {
        const platform: Platform | undefined = factory.getPlatform(0.46, { x: 40, y: 500 });

        expect(platform).toBeInstanceOf(GlassPlatform);
        expect(platform).toMatchObject({ kind: PlatformKind.Glass, position: { x: 40, y: 500 }, speed: -3, friction: -0.2, breakSpeed: 5, breakSlowdown: 0.2 });
    });

    it('makes nothing for a roll of 0.5, past both chances', () => {
        expect(factory.getPlatform(0.5, { x: 40, y: 500 })).toBeUndefined();
    });
});
