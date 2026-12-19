import {PlatformSprite} from './platform-sprite';
import {contextOf} from '../canvas/canvas';
import {
  givenABoardCanvas,
  givenACanvasPainted,
  pixelsOf,
  pixelsUnder,
} from '../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

const RED: string = '#ff0000';

function givenARedPlatformSprite(): PlatformSprite {
  return new PlatformSprite(
    givenACanvasPainted(4, 10, [
      {position: aPoint(0, 0), w: 4, h: 10, color: RED},
    ]),
  );
}

describe('PlatformSprite', () => {
  it('draws the whole platform at its position, rounded to whole art pixels, while it is on the board: (10.4, 0.4) to (10, 0)', () => {
    const sprite: PlatformSprite = givenARedPlatformSprite();
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {position: aPoint(10.4, 0.4)});

    expect(pixelsUnder(board, sprite.canvas, aPoint(10, 0))).toEqual(
      Array(10).fill(Array(4).fill(RED)),
    );
  });

  it('dissolves the part left on the board as the platform leaves the top: 10 px tall at -5, its 5 lower rows with every other pixel gone', () => {
    const sprite: PlatformSprite = givenARedPlatformSprite();
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {position: aPoint(0, -5)});

    expect(
      pixelsOf(board)
        .slice(0, 5)
        .map(row => row.slice(0, 4)),
    ).toEqual(
      Array.from({length: 5}, (_, row) =>
        Array.from({length: 4}, (_, x) =>
          (x + row + 5) % 2 === 1 ? RED : 'transparent',
        ),
      ),
    );
  });
});
