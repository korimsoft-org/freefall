import { ObjectGenerator } from './object-generator';
import { PlatformGenerator } from '../platform/platform-generator';
import { Life } from '../item/life/life';
import type { SpawningConfig } from '../game-config/game-config';
import { givenRandomNumbers, BasicPlatform, PLATFORM_SPEED_3_PER_TICK_UP } from '../test/fixtures/fixtures';

const BOARD_300_BY_500 = { width: 300, height: 500 };
const HALF_PLATFORMS_ONE_IN_100_WITH_A_LIFE: SpawningConfig = { basic: { chance: 0.5, friction: 0, items: { life: 0.01 } } };

type Generated = {
    generator: ObjectGenerator,
    platforms: jest.Mock<void, [BasicPlatform]>,
    items: jest.Mock,
};

function givenAGenerator(spawning: SpawningConfig): Generated {
    const generator: ObjectGenerator = new ObjectGenerator(spawning, new PlatformGenerator(BOARD_300_BY_500, PLATFORM_SPEED_3_PER_TICK_UP, 0));
    const platforms: jest.Mock<void, [BasicPlatform]> = jest.fn();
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
        const { generator, platforms, items } = givenAGenerator({ basic: { chance: 1, friction: 0, items: { life: 1 } } });

        generator.tick();

        expect(platforms).toHaveBeenCalledTimes(1);
        expect(items).toHaveBeenCalledTimes(1);
    });

    it('makes nothing while the last platform is still too close to the bottom, whatever the rolls', () => {
        givenRandomNumbers(0);
        const { generator, platforms, items } = givenAGenerator({ basic: { chance: 1, friction: 0, items: { life: 1 } } });
        generator.tick();

        generator.tick();

        expect(platforms).toHaveBeenCalledTimes(1);
        expect(items).toHaveBeenCalledTimes(1);
    });
});
