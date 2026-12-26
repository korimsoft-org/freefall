import {CollisionZoneKind} from '../collision/collision-zones';
import {givenAPlatform} from '../test/fixtures/fixtures';
import {BasicPlatform} from './basic-platform/basic-platform';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import {
  givenAGlassPlatform,
  givenAnIcePlatform,
  givenAStickyPlatform,
} from '../test/fixtures/platforms';
import type {AbstractPlatform} from './abstract-platform';

type PlatformMaker = (placement: {
  position: Point;
  speed: number;
}) => AbstractPlatform;

const EVERY_KIND: [string, PlatformMaker][] = [
  ['basic', givenAPlatform],
  ['glass', givenAGlassPlatform],
  ['sticky', givenAStickyPlatform],
  ['ice', givenAnIcePlatform],
];

describe.each(EVERY_KIND)(
  'a %s platform',
  (_kind: string, givenAPlatformOfTheKind: PlatformMaker) => {
    it('rises by its speed and remembers where it was before its last move', () => {
      const platform: AbstractPlatform = givenAPlatformOfTheKind({
        position: aPoint(100, 200),
        speed: -3,
      });
      expect(platform.previousPosition.y).toBe(200);

      platform.move();

      expect(platform.previousPosition.y).toBe(200);
      expect(platform.position.y).toBe(197);
    });

    it('reports itself once it is wholly over the top of the board: 10 px tall, at -10 after a move of 3 from -7', () => {
      const platform: AbstractPlatform = givenAPlatformOfTheKind({
        position: aPoint(100, -7),
        speed: -3,
      });
      platform.overTop = jest.fn();

      platform.move();

      expect(platform.overTop).toHaveBeenCalledWith(platform);
    });

    it('stays on the board while a row of its 10 is still on it: at -9 after a move of 3 from -6', () => {
      const platform: AbstractPlatform = givenAPlatformOfTheKind({
        position: aPoint(100, -6),
        speed: -3,
      });
      platform.overTop = jest.fn();

      platform.move();

      expect(platform.overTop).not.toHaveBeenCalled();
    });
  },
);

describe('AbstractPlatform', () => {
  it('has a collision zone where it is and where it was before its last move', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });

    platform.move();

    expect(platform.getCollisionZone()).toEqual({
      kind: CollisionZoneKind.Rect,
      previousPosition: aPoint(100, 200),
      position: aPoint(100, 197),
      width: 100,
      height: 10,
    });
  });

  it('has the material it was made with: friction 0.5, bounce 0.25, top speed share 1 and corner kick 0.5', () => {
    const platform: BasicPlatform = new BasicPlatform(aPoint(100, 200), -3, {
      friction: 0.5,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 0.5,
    });

    expect(platform).toMatchObject({
      friction: 0.5,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 0.5,
    });
  });

  it('tells its landed callback that the ball landed hard on it', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    platform.landed = jest.fn();

    platform.landedHard();

    expect(platform.landed).toHaveBeenCalledWith(platform);
  });
});

describe('AbstractPlatform exploding', () => {
  it('tells whoever listens that it exploded', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    platform.exploded = jest.fn();

    platform.explode();

    expect(platform.exploded).toHaveBeenCalledWith(platform);
  });

  it('explodes only once, however often the ball touches it again', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });
    platform.exploded = jest.fn();

    platform.explode();
    platform.explode();

    expect(platform.exploded).toHaveBeenCalledTimes(1);
  });
});
