import { PlatformFactory, type PlatformFactoryConfiguration } from './platform-factory';
import type { Platform } from './platform';
import { PlatformKind } from './platform-kind';
import { BasicPlatform } from './basic-platform/basic-platform';
import { GlassPlatform } from './glass-platform/glass-platform';
import { StickyPlatform } from './sticky-platform/sticky-platform';

const BASIC_0_4_GLASS_0_05_STICKY_0_05: PlatformFactoryConfiguration = {
    chances: { [PlatformKind.Basic]: 0.4, [PlatformKind.Glass]: 0.05, [PlatformKind.Sticky]: 0.05 },
    speedPerTick: -3,
    basic: { friction: 0.5, bounce: 0.25 },
    glass: { friction: -0.2, bounce: 0.3, breakSpeed: 5, breakSlowdown: 0.2, crackingDurationTicks: 38 },
    sticky: { friction: 0.6, bounce: 0 },
};

describe('PlatformFactory', () => {
    const factory: PlatformFactory = new PlatformFactory(BASIC_0_4_GLASS_0_05_STICKY_0_05);

    it('makes a basic platform where it is asked, with the speed and the basic friction and bounce, for a roll of 0.39, under 0.4', () => {
        const platform: Platform | undefined = factory.getPlatform(0.39, { x: 40, y: 500 });

        expect(platform).toBeInstanceOf(BasicPlatform);
        expect(platform).toMatchObject({ kind: PlatformKind.Basic, position: { x: 40, y: 500 }, speed: -3, friction: 0.5, bounce: 0.25 });
    });

    it('makes a glass platform where it is asked, with the speed and the glass friction, bounce, break speed and slowdown, for a roll of 0.41, between 0.4 and 0.4 + 0.05', () => {
        const platform: Platform | undefined = factory.getPlatform(0.41, { x: 40, y: 500 });

        expect(platform).toBeInstanceOf(GlassPlatform);
        expect(platform).toMatchObject({ kind: PlatformKind.Glass, position: { x: 40, y: 500 }, speed: -3, friction: -0.2, bounce: 0.3, breakSpeed: 5, breakSlowdown: 0.2 });
    });

    it('makes a sticky platform where it is asked, with the speed and the sticky friction and bounce, for a roll of 0.46, between 0.45 and 0.45 + 0.05', () => {
        const platform: Platform | undefined = factory.getPlatform(0.46, { x: 40, y: 500 });

        expect(platform).toBeInstanceOf(StickyPlatform);
        expect(platform).toMatchObject({ kind: PlatformKind.Sticky, position: { x: 40, y: 500 }, speed: -3, friction: 0.6, bounce: 0 });
    });

    it('makes nothing for a roll of 0.5, past all the chances', () => {
        expect(factory.getPlatform(0.5, { x: 40, y: 500 })).toBeUndefined();
    });
});
