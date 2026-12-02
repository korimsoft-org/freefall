import type { Point } from '../geometry/geometry';
import { contextOf } from '../canvas/canvas';
import { BoardSprite } from './sprite-canvas';
import { givenABoardCanvas, givenACanvasPainted, pixelsOf, pixelsUnder } from '../test/fixtures/fixtures';

class SpriteAt extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, topLeft: Point): void {
        this.drawAt(ctx, topLeft);
    }
}

describe('BoardSprite', () => {
    it('draws its image with the top left corner at the board point, at whole art pixels of 2 board units', () => {
        const sprite = new SpriteAt(givenACanvasPainted(2, 1, [{ position: { x: 0, y: 0 }, w: 2, h: 1, color: '#abcdef' }]));
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { x: 21, y: 8 });

        // (21, 8) is art pixel (10.5, 4), which rounds to (11, 4)
        expect(pixelsUnder(board, sprite.canvas, { x: 11, y: 4 })).toEqual(pixelsOf(sprite.canvas));
    });
});
