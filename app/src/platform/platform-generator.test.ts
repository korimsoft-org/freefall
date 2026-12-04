import { PlatformGenerator } from './platform-generator';
import { givenRandomNumbers, BasicPlatform, PLATFORM_SPEED_3_PER_TICK_UP } from '../test/fixtures/fixtures';

const BOARD_300_BY_500 = { width: 300, height: 500 };

afterEach(() => {
    jest.restoreAllMocks();
});

describe('PlatformGenerator', () => {
    it('makes a 100 × 10 px platform rising 3 px per move at the bottom, 0.25 of the way across the 200 px left beside it for a place roll of 0.25', () => {
        givenRandomNumbers(0.25);
        const generator: PlatformGenerator = new PlatformGenerator(BOARD_300_BY_500, PLATFORM_SPEED_3_PER_TICK_UP, 0);

        const platform: BasicPlatform | undefined = generator.nextPlatform();

        expect(platform).toMatchObject({
            position: { x: 50, y: 500 },
            width: 100,
            height: 10,
            speed: -3,
        });
    });

    it('gives each platform the speed it was made with: 6 px per move up for −6', () => {
        givenRandomNumbers(0);
        const generator: PlatformGenerator = new PlatformGenerator(BOARD_300_BY_500, -6, 0);

        const platform: BasicPlatform | undefined = generator.nextPlatform();

        expect(platform?.speed).toBe(-6);
    });

    it('gives each platform the friction it was made with: 0.5 for a sticky one', () => {
        givenRandomNumbers(0);
        const generator: PlatformGenerator = new PlatformGenerator(BOARD_300_BY_500, PLATFORM_SPEED_3_PER_TICK_UP, 0.5);

        const platform: BasicPlatform | undefined = generator.nextPlatform();

        expect(platform?.friction).toBe(0.5);
    });

    it('makes the next platform only once the last one has risen more than 30 px: not after 10 moves of 3 px, but after 11', () => {
        givenRandomNumbers(0);
        const generator: PlatformGenerator = new PlatformGenerator(BOARD_300_BY_500, PLATFORM_SPEED_3_PER_TICK_UP, 0);
        const first: BasicPlatform = generator.nextPlatform() as BasicPlatform;

        for (let move = 0; move < 10; move++) {
            first.move();
        }
        expect(generator.nextPlatform()).toBeUndefined();

        first.move();
        expect(generator.nextPlatform()).toBeDefined();
    });
});
