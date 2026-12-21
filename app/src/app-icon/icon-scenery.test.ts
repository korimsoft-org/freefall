import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {ballPixels} from '../ball/ball-pixels';
import {givenAppIconColors} from '../test/fixtures/app-icon';
import {givenTheme} from '../test/fixtures/fixtures';
import {
  StarKind,
  paintFallingBall,
  paintPlatform,
  paintStars,
} from './icon-scenery';
import {emptyPicture} from './picture';

const _ = null;

describe('paintStars', () => {
  it('paints a far and a near star as one pixel, and a bright one with a glow on its four sides', () => {
    const {star} = givenTheme();
    const picture: PixelGrid = emptyPicture(5);

    paintStars(
      picture,
      [
        {at: aPoint(0, 0), kind: StarKind.Far},
        {at: aPoint(4, 0), kind: StarKind.Near},
        {at: aPoint(2, 3), kind: StarKind.Bright},
      ],
      star,
    );

    expect(picture).toEqual([
      [star.far, _, _, _, star.near],
      [_, _, _, _, _],
      [_, _, star.glow, _, _],
      [_, star.glow, star.bright, star.glow, _],
      [_, _, star.glow, _, _],
    ]);
  });
});

describe('paintFallingBall', () => {
  it('paints the game ball at the point, outlined on its sides, under ghosts dithered in their colours, each the spacing higher, the farthest highest', () => {
    const colors = givenAppIconColors({outline: 'o', ghosts: ['far', 'near']});
    const ball: PixelGrid = ballPixels(2, colors.theme.ball);
    const picture: PixelGrid = emptyPicture(8);

    paintFallingBall(
      picture,
      {at: aPoint(1, 5), diameter: 2, ghostSpacing: 2},
      colors,
    );

    expect(picture).toEqual([
      [_, _, _, _, _, _, _, _],
      [_, 'far', _, _, _, _, _, _],
      [_, _, 'far', _, _, _, _, _],
      [_, 'near', _, _, _, _, _, _],
      [_, 'o', 'o', _, _, _, _, _],
      ['o', ball[0][0], ball[0][1], 'o', _, _, _, _],
      ['o', ball[1][0], ball[1][1], 'o', _, _, _, _],
      [_, 'o', 'o', _, _, _, _, _],
    ]);
  });
});

describe('paintPlatform', () => {
  it('paints the basic platform in the rect, its bottom edge over its lit left edge, with a one-pixel outline around it', () => {
    const colors = givenAppIconColors({outline: 'o'});
    const {top, shadow, glint} = colors.theme.platform;
    const picture: PixelGrid = emptyPicture(6);

    paintPlatform(picture, {position: aPoint(1, 1), w: 4, h: 2}, colors);

    expect(picture).toEqual([
      ['o', 'o', 'o', 'o', 'o', 'o'],
      ['o', top, top, top, shadow, 'o'],
      ['o', shadow, glint, shadow, shadow, 'o'],
      ['o', 'o', 'o', 'o', 'o', 'o'],
      [_, _, _, _, _, _],
      [_, _, _, _, _, _],
    ]);
  });
});
