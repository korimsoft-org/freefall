import {edgesContact} from './edges-contact';
import {CollisionZoneKind, type CollisionEdges} from './collision-zones';
import {givenACollisionCircle} from '../test/fixtures/collision';
import type {Point} from '../geometry/geometry';
import {aPoint} from '../geometry/point';
import {aContact, type Side} from './contact';

const ZONE: CollisionEdges = {
  kind: CollisionZoneKind.Edges,
  left: 0,
  top: 8,
  right: 300,
  bottom: 492,
};

describe('edgesContact, for edges at 0, 8, 300 and 492 and a circle of radius 10', () => {
  it.each<[Side, Point, Point]>([
    ['left', aPoint(9, 100), aPoint(10, 100)],
    ['right', aPoint(291, 100), aPoint(290, 100)],
    ['top', aPoint(150, 17.5), aPoint(150, 18)],
    ['bottom', aPoint(150, 482.5), aPoint(150, 482)],
  ])(
    'pushes a circle past the %s edge back inside it',
    (side: Side, at: Point, position: Point) => {
      expect(
        edgesContact(givenACollisionCircle({at, radius: 10}), ZONE),
      ).toEqual(aContact(side, position));
    },
  );

  it.each([
    [
      'returns no contact (undefined) for a circle at (10, 18), which touches the left and the top edge from inside without crossing them',
      aPoint(10, 18),
    ],
    [
      'returns no contact (undefined) for a circle at (290, 482), which touches the right and the bottom edge from inside without crossing them',
      aPoint(290, 482),
    ],
  ])('%s', (_description: string, at: Point) => {
    expect(
      edgesContact(givenACollisionCircle({at, radius: 10}), ZONE),
    ).toBeUndefined();
  });

  it.each([
    [
      'returns no contact (undefined) for a circle at (150, -1000), far above the board, when the top edge is at -Infinity',
      aPoint(150, -1000),
    ],
    [
      'returns no contact (undefined) for a circle at (150, 1000), far below the board, when the bottom edge is at Infinity',
      aPoint(150, 1000),
    ],
  ])('%s', (_description: string, at: Point) => {
    const walls: CollisionEdges = {
      kind: CollisionZoneKind.Edges,
      left: 0,
      top: -Infinity,
      right: 300,
      bottom: Infinity,
    };

    expect(
      edgesContact(givenACollisionCircle({at, radius: 10}), walls),
    ).toBeUndefined();
  });
});
