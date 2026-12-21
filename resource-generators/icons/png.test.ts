import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {iconPng} from './png.ts';
import {pixelsOfPng} from './png-pixels.ts';

const RED_PIXEL = '255,0,0,255';
const BLUE_PIXEL = '0,0,255,255';

describe('iconPng', () => {
  it('draws each art pixel as a block of whole screen pixels, some a pixel wider when the size is not a whole multiple: 2 art pixels at 5 px are 3 and 2 wide', async () => {
    const png: Buffer = iconPng(
      [
        ['#ff0000', '#0000ff'],
        ['#0000ff', '#ff0000'],
      ],
      5,
    );

    const pixels: string[][] = await pixelsOfPng(png);

    const top: string[] = [
      RED_PIXEL,
      RED_PIXEL,
      RED_PIXEL,
      BLUE_PIXEL,
      BLUE_PIXEL,
    ];
    const bottom: string[] = [
      BLUE_PIXEL,
      BLUE_PIXEL,
      BLUE_PIXEL,
      RED_PIXEL,
      RED_PIXEL,
    ];
    assert.deepEqual(pixels, [top, top, top, bottom, bottom]);
  });
});
