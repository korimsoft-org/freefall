import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import {
  SIDES,
  SIDES_AND_CORNERS,
  ditherOf,
  emptyPicture,
  outlineOf,
  paintBands,
  paintGridAt,
  paintRectsAt,
} from './picture.ts';

const _ = null;

describe('emptyPicture', () => {
  it('is a square of empty pixels', () => {
    assert.deepEqual(emptyPicture(2), [
      [_, _],
      [_, _],
    ]);
  });
});

describe('paintRectsAt', () => {
  it('paints each rect moved by the point, later ones over earlier ones, and drops what falls outside', () => {
    const picture: PixelGrid = emptyPicture(3);

    paintRectsAt(
      picture,
      [
        {position: aPoint(0, 0), w: 3, h: 2, color: 'a'},
        {position: aPoint(1, 0), w: 1, h: 1, color: 'b'},
      ],
      aPoint(1, 1),
    );

    assert.deepEqual(picture, [
      [_, _, _],
      [_, 'a', 'b'],
      [_, 'a', 'a'],
    ]);
  });
});

describe('paintGridAt', () => {
  it('paints the coloured pixels of the grid from the point and leaves the empty ones as they are', () => {
    const picture: PixelGrid = [
      ['x', 'x'],
      ['x', 'x'],
    ];

    paintGridAt(picture, [[_, 'a', 'b']], aPoint(0, 1));

    assert.deepEqual(picture, [
      ['x', 'x'],
      ['x', 'a'],
    ]);
  });
});

describe('outlineOf', () => {
  for (const {neighbours, offsets, outline} of [
    {
      neighbours: 'sides',
      offsets: SIDES,
      outline: [
        [_, 'o', _],
        ['o', _, 'o'],
        [_, 'o', _],
      ],
    },
    {
      neighbours: 'sides and corners',
      offsets: SIDES_AND_CORNERS,
      outline: [
        ['o', 'o', 'o'],
        ['o', _, 'o'],
        ['o', 'o', 'o'],
      ],
    },
  ]) {
    it(`colours the empty pixels around the shape that touch it on their ${neighbours}, in a grid one pixel larger on each side`, () => {
      assert.deepEqual(outlineOf([['a']], offsets, 'o'), outline);
    });
  }
});

describe('ditherOf', () => {
  it('keeps every other pixel of the shape, starting at its top left, in the one colour', () => {
    assert.deepEqual(
      ditherOf(
        [
          ['a', 'b', _],
          ['c', 'd', 'e'],
        ],
        'g',
      ),
      [
        ['g', _, _],
        [_, 'g', _],
      ],
    );
  });
});

describe('paintBands', () => {
  it('fills the picture with the bands from its bottom to its top, each as many rows as fit', () => {
    const picture: PixelGrid = emptyPicture(4);

    paintBands(picture, ['bottom', 'top']);

    assert.deepEqual(
      picture.map(row => row[0]),
      ['top', 'top', 'bottom', 'bottom'],
    );
    assert.deepEqual(picture[0], Array(4).fill('top'));
  });
});
