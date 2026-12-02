import { PlatformGenerator } from './platform-generator';
import { givenRandomNumbers, BasicPlatform, Size } from '../test/fixtures/fixtures';

const BOARD_300_BY_500 = { width: 300, height: 500 };

function givenAGenerator(board: Size): { generator: PlatformGenerator, generated: jest.Mock } {
    const generator = new PlatformGenerator(board);
    const generated = jest.fn();
    generator.platformGenerated = generated;
    return { generator, generated };
}

function generatedPlatform(generated: jest.Mock): BasicPlatform {
    return generated.mock.calls[0][0] as BasicPlatform;
}

afterEach(() => {
    jest.restoreAllMocks();
});

describe('PlatformGenerator', () => {
    it('makes no platform when the chance roll is 0.5 or more', () => {
        givenRandomNumbers(0.5);
        const { generator, generated } = givenAGenerator(BOARD_300_BY_500);

        generator.randomPlatform();

        expect(generated).not.toHaveBeenCalled();
    });

    it('makes a 100 × 10 px platform rising 3 px per move at the bottom, at a random place across the board', () => {
        // chance roll 0.49 (< 0.5), then place roll 0.25
        givenRandomNumbers(0.49, 0.25);
        const { generator, generated } = givenAGenerator(BOARD_300_BY_500);

        generator.randomPlatform();

        expect(generated).toHaveBeenCalledTimes(1);
        expect(generatedPlatform(generated)).toMatchObject({
            // 0.25 of the room left beside a 100 px platform on a 300 px board
            position: { x: 0.25 * (300 - 100), y: 500 },
            width: 100,
            height: 10,
            speed: -3,
        });
    });

    it('makes the next platform only once the last one has risen more than 30 px', () => {
        givenRandomNumbers(0);
        const { generator, generated } = givenAGenerator(BOARD_300_BY_500);
        generator.randomPlatform();
        const first = generatedPlatform(generated);

        // 10 moves of 3 px: exactly 30 px
        for (let move = 0; move < 10; move++) {
            first.move();
        }
        generator.randomPlatform();
        expect(generated).toHaveBeenCalledTimes(1);

        first.move();
        generator.randomPlatform();
        expect(generated).toHaveBeenCalledTimes(2);
    });
});
