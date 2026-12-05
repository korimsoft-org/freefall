import { createPlatformFactories, type PlatformTicks } from './platform-factories';
import { PlatformKind } from '../platform/platform-kind';
import type { Platform } from '../platform/platform';
import { BasicPlatform } from '../platform/basic-platform/basic-platform';
import { GlassPlatform } from '../platform/glass-platform/glass-platform';

const TICKS: PlatformTicks = { speed: -3, basicFriction: 0.5, glass: { friction: -0.2, breakSpeed: 5, breakSlowdown: 0.2, crackTicks: 38 } };

describe('createPlatformFactories', () => {
    it('makes a basic platform where it is asked, with the speed and the basic friction', () => {
        const platform: Platform = createPlatformFactories(TICKS)[PlatformKind.Basic]({ x: 40, y: 500 });

        expect(platform).toBeInstanceOf(BasicPlatform);
        expect(platform).toMatchObject({ position: { x: 40, y: 500 }, speed: -3, friction: 0.5 });
    });

    it('makes a glass platform where it is asked, with the speed and the glass friction, break speed and slowdown', () => {
        const platform: Platform = createPlatformFactories(TICKS)[PlatformKind.Glass]({ x: 40, y: 500 });

        expect(platform).toBeInstanceOf(GlassPlatform);
        expect(platform).toMatchObject({ position: { x: 40, y: 500 }, speed: -3, friction: -0.2, breakSpeed: 5, breakSlowdown: 0.2 });
    });
});
