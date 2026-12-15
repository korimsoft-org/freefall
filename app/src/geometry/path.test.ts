import {aPath} from './path';
import type {Point} from 'korimsoft-korimath';
import type {Path} from './geometry';

describe('aPath', () => {
  it.each([
    [
      'down',
      {x: 10, y: 20},
      {x: 10, y: 60},
      {from: {x: 10, y: 20}, to: {x: 10, y: 60}},
    ],
    [
      'left and up',
      {x: 30, y: 60},
      {x: 10, y: 20},
      {from: {x: 30, y: 60}, to: {x: 10, y: 20}},
    ],
  ])(
    'goes %s from %j to %j: %j',
    (_case: string, from: Point, to: Point, path: Path) => {
      expect(aPath(from, to)).toEqual(path);
    },
  );
});
