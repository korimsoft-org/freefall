import {rectContact} from './rect-contact';
import {
  givenA100By10Rect,
  givenACollisionCircle,
} from '../test/fixtures/collision';
import {aPoint} from 'korimsoft-korimath';
import {aContact} from './contact';

const RECT = givenA100By10Rect({at: aPoint(100, 100)});

describe('rectContact, for a 100 × 10 px rectangle at (100, 100) and a circle of radius 10', () => {
  it('is where the circle ended up, when that overlaps the rectangle', () => {
    const circle = givenACollisionCircle({
      from: aPoint(120, 60),
      at: aPoint(150, 95),
      radius: 10,
    });

    expect(rectContact(circle, RECT)).toEqual(aContact('top', aPoint(150, 90)));
  });

  it('follows the path of a circle that passed the rectangle in one move', () => {
    const circle = givenACollisionCircle({
      from: aPoint(150, 80),
      at: aPoint(150, 110),
      radius: 10,
    });

    expect(rectContact(circle, RECT)).toEqual(aContact('top', aPoint(150, 90)));
  });

  it('is none for a circle that never comes near the rectangle', () => {
    const circle = givenACollisionCircle({
      from: aPoint(150, 20),
      at: aPoint(150, 30),
      radius: 10,
    });

    expect(rectContact(circle, RECT)).toBeUndefined();
  });
});
