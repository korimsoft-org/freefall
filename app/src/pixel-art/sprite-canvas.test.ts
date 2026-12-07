import { gridSprite } from './sprite-canvas';
import { pixelsOf } from '../test/fixtures/fixtures';

describe('gridSprite', () => {
    it('is a canvas as big as the 2 × 3 grid, each coloured cell one pixel and each empty cell transparent', () => {
        const canvas: HTMLCanvasElement = gridSprite([
            ['#aa0001', null],
            [null, '#bb0001'],
            ['#cc0001', '#cc0001'],
        ]);

        expect([canvas.width, canvas.height]).toEqual([2, 3]);
        expect(pixelsOf(canvas)).toEqual([
            ['#aa0001', 'transparent'],
            ['transparent', '#bb0001'],
            ['#cc0001', '#cc0001'],
        ]);
    });
});
