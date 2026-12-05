import { PlatformGenerator, type PlatformFactory } from './platform-generator';
import type { Platform } from './platform';
import type { Point } from '../geometry/geometry';
import { givenAPlatform, givenRandomNumbers, PLATFORM_SPEED_3_PER_TICK_UP } from '../test/fixtures/fixtures';

const BOARD_300_BY_500 = { width: 300, height: 500 };
const RISING_BASIC: PlatformFactory = position => givenAPlatform({ position, speed: PLATFORM_SPEED_3_PER_TICK_UP });

afterEach(() => {
    jest.restoreAllMocks();
});

describe('PlatformGenerator', () => {
    it('makes the platform at the bottom, 0.25 of the way across the 200 px a 100 px platform leaves on a 300 px board for a place roll of 0.25', () => {
        givenRandomNumbers(0.25);
        const generator: PlatformGenerator = new PlatformGenerator(BOARD_300_BY_500);
        const make: jest.Mock<Platform, [Point]> = jest.fn(RISING_BASIC);

        const platform: Platform | undefined = generator.nextPlatform(make);

        expect(make).toHaveBeenCalledWith({ x: 50, y: 500 });
        expect(platform).toBe(make.mock.results[0].value);
    });

    it('makes the next platform only once the last one has risen more than 30 px: not after 10 moves of 3 px, but after 11', () => {
        givenRandomNumbers(0);
        const generator: PlatformGenerator = new PlatformGenerator(BOARD_300_BY_500);
        const first: Platform = generator.nextPlatform(RISING_BASIC) as Platform;

        for (let move = 0; move < 10; move++) {
            first.move();
        }
        expect(generator.nextPlatform(RISING_BASIC)).toBeUndefined();

        first.move();
        expect(generator.nextPlatform(RISING_BASIC)).toBeDefined();
    });
});
