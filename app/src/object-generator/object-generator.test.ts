import { ObjectGenerator } from './object-generator';
import { createPlatformFactories } from './platform-factories';
import { PlatformGenerator, type PlatformFactory } from '../platform/platform-generator';
import type { PlatformKind } from '../platform/platform-kind';
import type { Platform } from '../platform/platform';
import { BasicPlatform } from '../platform/basic-platform/basic-platform';
import { GlassPlatform } from '../platform/glass-platform/glass-platform';
import { Life } from '../item/life/life';
import type { SpawningConfig } from '../game-config/game-config';
import { givenRandomNumbers, PLATFORM_SPEED_3_PER_TICK_UP } from '../test/fixtures/fixtures';
import { NO_GLASS, onlyBasic } from '../test/fixtures/platforms';

const BOARD_300_BY_500 = { width: 300, height: 500 };
const HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE: SpawningConfig = onlyBasic({ chance: 0.5, friction: 0, items: { life: 0.01 } });

type Generated = {
    generator: ObjectGenerator,
    platforms: jest.Mock<void, [Platform]>,
    items: jest.Mock,
};

function givenAGenerator(spawning: SpawningConfig): Generated {
    const factories: Record<PlatformKind, PlatformFactory> = createPlatformFactories({ speed: PLATFORM_SPEED_3_PER_TICK_UP, basicFriction: 0, glass: { friction: 0, breakSpeed: 5, breakSlowdown: 0.2, crackTicks: 38 } });
    const generator: ObjectGenerator = new ObjectGenerator(spawning, new PlatformGenerator(BOARD_300_BY_500), factories);
    const platforms: jest.Mock<void, [Platform]> = jest.fn();
    const items: jest.Mock = jest.fn();
    generator.platformGenerated = platforms;
    generator.itemGenerated = items;
    return { generator, platforms, items };
}

afterEach(() => {
    jest.restoreAllMocks();
});

describe('ObjectGenerator', () => {
    it('makes nothing when the platform roll is 0.5 or more, for a platform chance of 0.5', () => {
        givenRandomNumbers(0.5);
        const { generator, platforms, items } = givenAGenerator(HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE);

        generator.tick();

        expect(platforms).not.toHaveBeenCalled();
        expect(items).not.toHaveBeenCalled();
    });

    it('makes a platform with no item for a platform roll of 0.49 and an item roll of 0.01, not under the life chance of 0.01', () => {
        givenRandomNumbers(0.49, 0.25, 0.01);
        const { generator, platforms, items } = givenAGenerator(HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE);

        generator.tick();

        expect(platforms).toHaveBeenCalledTimes(1);
        expect(platforms.mock.calls[0][0].position).toEqual({ x: 50, y: 500 });
        expect(items).not.toHaveBeenCalled();
    });

    it('puts a life on the new platform for an item roll of 0.009, under the life chance of 0.01', () => {
        givenRandomNumbers(0.49, 0.25, 0.009, 0);
        const { generator, platforms, items } = givenAGenerator(HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE);

        generator.tick();

        expect(items).toHaveBeenCalledTimes(1);
        const life: Life = items.mock.calls[0][0];
        expect(life).toBeInstanceOf(Life);
        expect(life.carrier).toBe(platforms.mock.calls[0][0]);
    });

    it('takes its chances from the config it is given: a platform chance of 1 and a life chance of 1 put a life on every platform', () => {
        givenRandomNumbers(0.99);
        const { generator, platforms, items } = givenAGenerator(onlyBasic({ chance: 1, friction: 0, items: { life: 1 } }));

        generator.tick();

        expect(platforms).toHaveBeenCalledTimes(1);
        expect(items).toHaveBeenCalledTimes(1);
    });

    it('makes nothing while the last platform is still too close to the bottom, whatever the rolls', () => {
        givenRandomNumbers(0);
        const { generator, platforms, items } = givenAGenerator(onlyBasic({ chance: 1, friction: 0, items: { life: 1 } }));
        generator.tick();

        generator.tick();

        expect(platforms).toHaveBeenCalledTimes(1);
        expect(items).toHaveBeenCalledTimes(1);
    });

    describe('with basic platforms at 0.45 and glass at 0.05, stacked on one roll', () => {
        const BASIC_THEN_GLASS: SpawningConfig = {
            basic: { chance: 0.45, friction: 0, items: {} },
            glass: { ...NO_GLASS, chance: 0.05, items: { life: 1 } },
        };

        it('makes a basic platform for a roll of 0.44, under 0.45', () => {
            givenRandomNumbers(0.44, 0.5);
            const { generator, platforms } = givenAGenerator(BASIC_THEN_GLASS);

            generator.tick();

            expect(platforms.mock.calls[0][0]).toBeInstanceOf(BasicPlatform);
        });

        it('makes a glass platform for a roll of 0.46, between 0.45 and 0.45 + 0.05, with the items of glass: a life for a life chance of 1', () => {
            givenRandomNumbers(0.46, 0.5);
            const { generator, platforms, items } = givenAGenerator(BASIC_THEN_GLASS);

            generator.tick();

            expect(platforms.mock.calls[0][0]).toBeInstanceOf(GlassPlatform);
            expect(items).toHaveBeenCalledTimes(1);
        });

        it('makes nothing for a roll of 0.5, past both', () => {
            givenRandomNumbers(0.5);
            const { generator, platforms } = givenAGenerator(BASIC_THEN_GLASS);

            generator.tick();

            expect(platforms).not.toHaveBeenCalled();
        });
    });
});
