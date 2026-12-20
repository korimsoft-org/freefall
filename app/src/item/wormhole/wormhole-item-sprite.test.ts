import type {PlacedSprite} from '../../pixel-art/board-sprite';
import {createWormholeItemSprite} from './wormhole-item-sprite';
import {wormholeItemPixels} from './wormhole-item-pixels';
import {contextOf} from '../../canvas/canvas';
import {
  givenABoardCanvas,
  givenTheme,
  pixelsOf,
  pixelsUnder,
} from '../../test/fixtures/fixtures';
import type {Theme} from '../../theme/theme';
import {aPoint} from 'korimsoft-korimath';

describe('createWormholeItemSprite', () => {
  it('paints the swirl pixel by pixel, transparent around it', () => {
    const theme: Theme = givenTheme();

    const sprite: PlacedSprite = createWormholeItemSprite(theme);

    const expected: string[][] = wormholeItemPixels(theme).map(row =>
      row.map(color => color ?? 'transparent'),
    );
    expect(pixelsOf(sprite.canvas)).toEqual(expected);
  });
});

describe('the wormhole sprite', () => {
  it('draws the swirl with its top left corner at (141.4, 20.6), rounded to the whole art pixel (141, 21)', () => {
    const sprite: PlacedSprite = createWormholeItemSprite(givenTheme());
    const board: HTMLCanvasElement = givenABoardCanvas();

    sprite.draw(contextOf(board), {position: aPoint(141.4, 20.6)});

    expect(pixelsUnder(board, sprite.canvas, aPoint(141, 21))).toEqual(
      pixelsOf(sprite.canvas),
    );
  });
});
