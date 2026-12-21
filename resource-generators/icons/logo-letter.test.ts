import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import {givenIconColors} from './test-colors.ts';
import {letterShape, paintLetter} from './logo-letter.ts';
import {emptyPicture} from './picture.ts';

describe('letterShape', () => {
  it('leans the letter one cell to the right every three rows, counted from its bottom row', () => {
    const rows: string[] = letterShape(['#', '#', '#', '#'], 1).map(row =>
      row.map(filled => (filled ? '#' : '.')).join(''),
    );

    assert.deepEqual(rows, ['.#', '#.', '#.', '#.']);
  });

  it('makes each cell a square of as many pixels as given', () => {
    assert.deepEqual(letterShape(['#.'], 2), [
      [true, true, false, false],
      [true, true, false, false],
    ]);
  });
});

describe('paintLetter', () => {
  it('paints the letter in bands from top to bottom, outlined on its sides and corners, its shadow showing two pixels down and right', () => {
    const colors = givenIconColors({
      letter: {bands: ['top', 'bottom'], outline: 'o', shadow: 's'},
    });
    const picture: PixelGrid = emptyPicture(5);

    paintLetter(picture, [[true], [true]], aPoint(1, 1), colors);

    assert.deepEqual(picture, [
      ['o', 'o', 'o', null, null],
      ['o', 'top', 'o', null, null],
      ['o', 'bottom', 'o', 's', null],
      ['o', 'o', 'o', 's', null],
      [null, null, 's', 's', null],
    ]);
  });
});
