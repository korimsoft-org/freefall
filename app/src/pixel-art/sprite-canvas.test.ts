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
    it('draws its image with the top left corner at the board point (21.4, 8.6), rounded to the whole art pixel (21, 9)', () => {
        const sprite = new SpriteAt(givenACanvasPainted(2, 1, [{ position: { x: 0, y: 0 }, w: 2, h: 1, color: '#abcdef' }]));
        const board = givenABoardCanvas();

        sprite.draw(contextOf(board), { x: 21.4, y: 8.6 });

        expect(pixelsUnder(board, sprite.canvas, { x: 21, y: 9 })).toEqual(pixelsOf(sprite.canvas));
    });
});
