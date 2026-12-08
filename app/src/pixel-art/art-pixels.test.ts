import { contextOf } from '../canvas/canvas';
import { drawImageAt } from './art-pixels';
import { givenABoardCanvas, givenACanvasPainted, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';
import { aPoint } from '../geometry/point';

describe('drawImageAt', () => {
    it('draws the image with its top left corner at (3.6, 4.4), rounded to the whole art pixel (4, 4)', () => {
        const image: HTMLCanvasElement = givenACanvasPainted(2, 2, [{ position: aPoint(0, 0), w: 2, h: 2, color: '#abcdef' }]);
        const board: HTMLCanvasElement = givenABoardCanvas();

        drawImageAt(contextOf(board), image, aPoint(3.6, 4.4));

        expect(pixelsUnder(board, image, aPoint(4, 4))).toEqual(pixelsOf(image));
    });
});
