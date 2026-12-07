import { contextOf } from '../canvas/canvas';
import { drawImageAt } from './art-pixels';
import { givenABoardCanvas, givenACanvasPainted, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';

describe('drawImageAt', () => {
    it('draws the image with its top left corner at (3.6, 4.4), rounded to the whole art pixel (4, 4)', () => {
        const image: HTMLCanvasElement = givenACanvasPainted(2, 2, [{ position: { x: 0, y: 0 }, w: 2, h: 2, color: '#abcdef' }]);
        const board: HTMLCanvasElement = givenABoardCanvas();

        drawImageAt(contextOf(board), image, { x: 3.6, y: 4.4 });

        expect(pixelsUnder(board, image, { x: 4, y: 4 })).toEqual(pixelsOf(image));
    });
});
