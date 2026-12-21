import {aPoint} from 'korimsoft-korimath';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {givenAppIconColors} from '../test/fixtures/app-icon';
import {letterShape, paintLetter} from './logo-letter';
import {emptyPicture} from './picture';

describe('letterShape', () => {
  it('leans the letter one cell to the right every three rows, counted from its bottom row', () => {
    const rows: string[] = letterShape(['#', '#', '#', '#'], 1).map(row =>
      row.map(filled => (filled ? '#' : '.')).join(''),
    );

    expect(rows).toEqual(['.#', '#.', '#.', '#.']);
  });

  it('makes each cell a square of as many pixels as given', () => {
    expect(letterShape(['#.'], 2)).toEqual([
      [true, true, false, false],
      [true, true, false, false],
    ]);
  });
});

describe('paintLetter', () => {
  it('paints the letter in bands from top to bottom, outlined on its sides and corners, its shadow showing two pixels down and right', () => {
    const colors = givenAppIconColors({
      letter: {bands: ['top', 'bottom'], outline: 'o', shadow: 's'},
    });
    const picture: PixelGrid = emptyPicture(5);

    paintLetter(picture, [[true], [true]], aPoint(1, 1), colors);

    expect(picture).toEqual([
      ['o', 'o', 'o', null, null],
      ['o', 'top', 'o', null, null],
      ['o', 'bottom', 'o', 's', null],
      ['o', 'o', 'o', 's', null],
      [null, null, 's', 's', null],
    ]);
  });
});
