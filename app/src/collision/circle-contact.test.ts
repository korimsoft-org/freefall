import {circleContact} from './circle-contact';
import type {CollisionCircle} from './collision-zones';
import {givenACollisionCircle} from '../test/fixtures/collision';
import {aPoint} from '../geometry/point';
import type {Point} from '../geometry/geometry';
import {aContact, type Side} from './contact';

const TARGET: CollisionCircle = givenACollisionCircle({
  at: aPoint(150, 200),
  radius: 6,
});

describe('circleContact, for a ball of radius 10 and a circle of radius 6 at (150, 200)', () => {
  it("is on the circle's top where the ball first came within both radii of its centre", () => {
    const ball: CollisionCircle = givenACollisionCircle({
      from: aPoint(150, 150),
      at: aPoint(150, 230),
      radius: 10,
    });

    expect(circleContact(ball, TARGET)).toEqual(
      aContact('top', aPoint(150, 184)),
    );
  });

  it('is none for a ball passing farther away than both radii', () => {
    const ball: CollisionCircle = givenACollisionCircle({
      from: aPoint(170, 150),
      at: aPoint(170, 250),
      radius: 10,
    });

    expect(circleContact(ball, TARGET)).toBeUndefined();
  });

  it.each<[Side, Point, Point, Point]>([
    ['left', aPoint(100, 200), aPoint(180, 200), aPoint(134, 200)],
    ['right', aPoint(200, 200), aPoint(120, 200), aPoint(166, 200)],
    ['bottom', aPoint(150, 250), aPoint(150, 170), aPoint(150, 216)],
  ])(
    "is on the circle's %s for a ball coming from there",
    (side: Side, from: Point, to: Point, position: Point) => {
      const ball: CollisionCircle = givenACollisionCircle({
        from,
        at: to,
        radius: 10,
      });

      expect(circleContact(ball, TARGET)).toEqual(aContact(side, position));
    },
  );

  it('pushes a ball that ends overlapping the circle out to its surface, also when it did not move', () => {
    const ball: CollisionCircle = givenACollisionCircle({
      at: aPoint(162, 200),
      radius: 10,
    });

    expect(circleContact(ball, TARGET)).toEqual(
      aContact('right', aPoint(166, 200)),
    );
  });

  it('is none for a ball that touches the circle exactly and moves away', () => {
    const ball: CollisionCircle = givenACollisionCircle({
      from: aPoint(150, 184),
      at: aPoint(150, 180),
      radius: 10,
    });

    expect(circleContact(ball, TARGET)).toBeUndefined();
  });

  it('follows a circle that moved too, measuring the ball from where the circle was and is', () => {
    const ball: CollisionCircle = givenACollisionCircle({
      from: aPoint(150, 150),
      at: aPoint(150, 160),
      radius: 10,
    });
    const rising: CollisionCircle = givenACollisionCircle({
      from: aPoint(150, 200),
      at: aPoint(150, 170),
      radius: 6,
    });

    expect(circleContact(ball, rising)).toEqual(
      aContact('top', aPoint(150, 154)),
    );
  });
});
