import {aContact, type Contact, type Side} from './contact';
import type {Point} from '../geometry/geometry';

describe('aContact', () => {
  it.each<[string, Side, Point, Point | undefined, Contact]>([
    [
      'on a side',
      'top',
      {x: 10, y: 20},
      undefined,
      {side: 'top', position: {x: 10, y: 20}},
    ],
    [
      'at a corner',
      'left',
      {x: 10, y: 20},
      {x: 15, y: 30},
      {side: 'left', position: {x: 10, y: 20}, corner: {x: 15, y: 30}},
    ],
  ])(
    'is %s: %s at %j, corner %j: %j',
    (
      _case: string,
      side: Side,
      position: Point,
      corner: Point | undefined,
      contact: Contact,
    ) => {
      expect(aContact(side, position, corner)).toStrictEqual(contact);
    },
  );
});
