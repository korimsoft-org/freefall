import {aRect, clampToRect} from './rect';
import type {Point} from 'korimsoft-korimath';
import type {Rect} from './geometry';

describe('aRect', () => {
  it.each([
    ['wide', {x: 0, y: 0}, 100, 10, {position: {x: 0, y: 0}, w: 100, h: 10}],
    [
      'tall',
      {x: 40, y: 250},
      10,
      100,
      {position: {x: 40, y: 250}, w: 10, h: 100},
    ],
  ])(
    'is %s at %j, %d wide and %d high: %j',
    (_case: string, position: Point, w: number, h: number, rect: Rect) => {
      expect(aRect(position, w, h)).toEqual(rect);
    },
  );
});

describe('clampToRect', () => {
  it.each([
    ['inside', {x: 30, y: 5}, {x: 30, y: 5}],
    ['left of and above', {x: -20, y: -8}, {x: 0, y: 0}],
    ['right of and below', {x: 140, y: 25}, {x: 100, y: 10}],
    ['beside, between top and bottom', {x: 120, y: 4}, {x: 100, y: 4}],
  ])(
    'keeps a point %s the bounds (0, 0) to (100, 10) at %j as %j',
    (_case: string, value: Point, clamped: Point) => {
      expect(clampToRect(value, {x: 0, y: 0}, {x: 100, y: 10})).toEqual(
        clamped,
      );
    },
  );
});
