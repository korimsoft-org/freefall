import type { Point } from '../geometry/geometry';
import { contextOf } from '../canvas/canvas';
import { BoardSprite, drawImageAt, gridSprite, PlacedSprite } from './sprite-canvas';
import { givenABoardCanvas, givenACanvasPainted, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';

class SpriteAt extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, topLeft: Point): void {
        this.drawAt(ctx, topLeft);
    }
}

describe('BoardSprite', () => {
    it('draws its image with the top left corner at the board point (21.4, 8.6), rounded to the whole art pixel (21, 9)', () => {
        const sprite = new SpriteAt(givenACanvasPainted(2, 1, [{ position: { x: 0, y: 0 }, w: 2, h: 1, color: '#abcdef' }]));
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { x: 21.4, y: 8.6 });

        expect(pixelsUnder(board, sprite.canvas, { x: 21, y: 9 })).toEqual(pixelsOf(sprite.canvas));
    });
});

describe('PlacedSprite', () => {
    it('draws its image with the top left corner at the shape position (21.4, 8.6), rounded to the whole art pixel (21, 9)', () => {
        const sprite: PlacedSprite = new PlacedSprite(givenACanvasPainted(2, 1, [{ position: { x: 0, y: 0 }, w: 2, h: 1, color: '#abcdef' }]));
        const board: HTMLCanvasElement = givenABoardCanvas();

        sprite.draw(contextOf(board), { position: { x: 21.4, y: 8.6 } });

        expect(pixelsUnder(board, sprite.canvas, { x: 21, y: 9 })).toEqual(pixelsOf(sprite.canvas));
    });
});

describe('drawImageAt', () => {
    it('draws the image with its top left corner at (3.6, 4.4), rounded to the whole art pixel (4, 4)', () => {
        const image: HTMLCanvasElement = givenACanvasPainted(2, 2, [{ position: { x: 0, y: 0 }, w: 2, h: 2, color: '#abcdef' }]);
        const board: HTMLCanvasElement = givenABoardCanvas();

        drawImageAt(contextOf(board), image, { x: 3.6, y: 4.4 });

        expect(pixelsUnder(board, image, { x: 4, y: 4 })).toEqual(pixelsOf(image));
    });
});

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
