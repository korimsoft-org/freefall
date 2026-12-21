import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type * as BallPixelsModule from '../../app/src/ball/ball-pixels.ts';
import type * as IconSceneryModule from './icon-scenery.ts';
import {importThroughVite} from './import-through-vite.ts';
import {givenIconColors} from './test-colors.ts';
import {emptyPicture} from './picture.ts';

const {StarKind, paintFallingBall, paintPlatform, paintStars} =
  await importThroughVite<typeof IconSceneryModule>(
    new URL('./icon-scenery.ts', import.meta.url),
  );
const {ballPixels} = await importThroughVite<typeof BallPixelsModule>(
  new URL('../../app/src/ball/ball-pixels.ts', import.meta.url),
);

const _ = null;

describe('paintStars', () => {
  it('paints a far and a near star as one pixel, and a bright one with a glow on its four sides', () => {
    const star = {far: 'far', near: 'near', bright: 'bright', glow: 'glow'};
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

    assert.deepEqual(picture, [
      ['far', _, _, _, 'near'],
      [_, _, _, _, _],
      [_, _, 'glow', _, _],
      [_, 'glow', 'bright', 'glow', _],
      [_, _, 'glow', _, _],
    ]);
  });
});

describe('paintFallingBall', () => {
  it('paints the game ball at the point, outlined on its sides, under ghosts dithered in their colours, each the spacing higher, the farthest highest', () => {
    const colors = givenIconColors({outline: 'o', ghosts: ['far', 'near']});
    const ball: PixelGrid = ballPixels(2, colors.theme.ball);
    const picture: PixelGrid = emptyPicture(8);

    paintFallingBall(
      picture,
      {at: aPoint(1, 5), diameter: 2, ghostSpacing: 2},
      colors,
    );

    assert.deepEqual(picture, [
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
    const colors = givenIconColors({outline: 'o'});
    const {top, shadow, glint} = colors.theme.platform;
    const picture: PixelGrid = emptyPicture(6);

    paintPlatform(picture, {position: aPoint(1, 1), w: 4, h: 2}, colors);

    assert.deepEqual(picture, [
      ['o', 'o', 'o', 'o', 'o', 'o'],
      ['o', top, top, top, shadow, 'o'],
      ['o', shadow, glint, shadow, shadow, 'o'],
      ['o', 'o', 'o', 'o', 'o', 'o'],
      [_, _, _, _, _, _],
      [_, _, _, _, _, _],
    ]);
  });
});
