import {Ball, HARD_BOUNCE_SPEED, SETTLE_SPEED} from './ball';
import type {BoardVisitor} from '../renderer/board-visitor';
import type {Collider, Pickup} from '../collision/collision-visitor';
import {BoardEdges} from '../board/board-edges';
import {SpikeTrap} from '../spikes/spike-trap';
import {
  givenABall,
  givenAPlatform,
  type BasicPlatform,
} from '../test/fixtures/fixtures';
import {
  givenAGlassPlatform,
  givenAnIcePlatform,
  givenAStickyPlatform,
} from '../test/fixtures/platforms';
import type {IcePlatform} from '../platform/ice-platform/ice-platform';
import type {StickyPlatform} from '../platform/sticky-platform/sticky-platform';
import type {
  GlassMaterial,
  GlassPlatform,
} from '../platform/glass-platform/glass-platform';
import type {Platform} from '../platform/platform';
import {BreakCause} from '../platform/break-cause';
import {aPoint, aVector, distanceBetween} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import {aSize} from '../geometry/size';
import {TopGate} from '../wormhole/top-gate';
import {givenABoardVisitor} from '../test/fixtures/visitors';

const BOARD_300_BY_500 = aSize(300, 500);

function onTheBoard(...platforms: Platform[]): Collider[] {
  return [
    new BoardEdges(BOARD_300_BY_500),
    ...platforms,
    new SpikeTrap(BOARD_300_BY_500),
  ];
}

function moveTimes(ball: Ball, times: number, ...platforms: Platform[]): void {
  for (let move = 0; move < times; move++) {
    ball.move(onTheBoard(...platforms));
  }
}

describe('Ball', () => {
  it('starts where it is put', () => {
    const ball: Ball = givenABall({position: aPoint(150, 30), radius: 10});

    expect(ball).toMatchObject({position: aPoint(150, 30), radius: 10});
  });

  it('falls and steers by its own gravity and sideways acceleration: 0.3 px and 2 px in its first move for 0.3 and 2', () => {
    const ball: Ball = givenABall({
      position: aPoint(150, 30),
      radius: 10,
      gravity: 0.3,
      sideways: {
        topSpeed: 5,
        acceleration: 2,
        airFriction: 1,
        minimalUserControlShare: 0.15,
      },
    });

    ball.goLeft();
    ball.move(onTheBoard());

    expect(ball.position.x).toBe(148);
    expect(ball.position.y).toBeCloseTo(30.3);
  });

  it('goes back to where it started, at rest, when asked', () => {
    const ball: Ball = givenABall({
      position: aPoint(150, 30),
      radius: 10,
      gravity: 0.1,
    });
    ball.goRight();
    moveTimes(ball, 5);

    ball.toInitialPosition();
    expect(ball).toMatchObject({position: aPoint(150, 30)});

    ball.move(onTheBoard());
    expect(ball.position.x).toBe(150);
    expect(ball.position.y).toBeCloseTo(30.1);
  });

  it('speeds up by 1.3 px a move while steered, to 6.5 px a move, then slides to a stop by 1.3 px a move when let go', () => {
    const ball: Ball = givenABall({
      position: aPoint(100, 100),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });

    ball.goRight();
    moveTimes(ball, 6);
    expect(ball.position.x).toBeCloseTo(
      100 + 1.3 + 2.6 + 3.9 + 5.2 + 6.5 + 6.5,
    );

    ball.stopHorizontal();
    moveTimes(ball, 5);
    expect(ball.position.x).toBeCloseTo(126 + 5.2 + 3.9 + 2.6 + 1.3);
  });

  it('turns when steered the other way, braking by 1.3 + 1.3 px a move', () => {
    const ball: Ball = givenABall({
      position: aPoint(150, 100),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.x = 6.5;

    ball.goLeft();
    moveTimes(ball, 3);

    expect(ball.velocity.x).toBeCloseTo(-1.3);
    expect(ball.position.x).toBeCloseTo(150 + 3.9 + 1.3 - 1.3);
  });

  it.each([
    [
      'brakes from 5 to 3.2 px a move on a platform of friction 0.5, by its friction and the air friction together, 0.5 + 1.3 px a move',
      0.5,
      3.2,
    ],
    [
      'brakes from 5 to 3.7 px a move on a platform of friction 0, only by the air friction, 1.3 px a move',
      0,
      3.7,
    ],
  ])('%s', (_description: string, friction: number, speed: number) => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
      friction,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 89.5),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.y = 1;
    ball.move(onTheBoard(platform));
    ball.velocity.x = 5;

    ball.move(onTheBoard(platform));

    expect(ball.velocity.x).toBeCloseTo(speed);
  });

  it('keeps the friction of the platform it bounced off for 3 moves, then brakes by the air friction alone: 0.7 px a move on a platform of friction −0.6, then 1.3', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
      friction: -0.6,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 89.5),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.y = 1;
    ball.move(onTheBoard(platform));
    ball.velocity.x = 6.5;

    moveTimes(ball, 4);

    expect(ball.velocity.x).toBeCloseTo(6.5 - 3 * 0.7 - 1.3);
  });

  it('starts at rest and falls 0.1 px further on each move for a gravity of 0.1: 0.1, 0.3, 0.6 px, without moving sideways', () => {
    const ball: Ball = givenABall({
      position: aPoint(150, 100),
      radius: 10,
      gravity: 0.1,
    });
    const positions: Point[] = [];

    for (let move = 0; move < 3; move++) {
      ball.move(onTheBoard());
      positions.push({...ball.position});
    }

    expect(positions).toEqual(
      [aPoint(150, 100.1), aPoint(150, 100.3), aPoint(150, 100.6)].map(
        ({x, y}) => aPoint(x, expect.closeTo(y)),
      ),
    );
  });

  it.each([
    [
      'hits a trap when its top edge reaches the tips of the top spikes, 8 px below the top',
      17,
      1,
    ],
    ['hits no trap while its top edge is still below the top spikes', 18, 0],
  ])(
    '%s: from y %d, one move of 0.1 px of gravity takes its top edge 10 px above y + 0.1 (%d hits)',
    (_case: string, y: number, hits: number) => {
      const ball: Ball = givenABall({
        position: aPoint(150, y),
        radius: 10,
        gravity: 0.1,
      });
      ball.hitsTrap = jest.fn();

      ball.move(onTheBoard());

      expect(ball.hitsTrap).toHaveBeenCalledTimes(hits);
      expect(ball.position.y).toBeCloseTo(y + 0.1);
    },
  );

  it('stops with its bottom edge on the tips of the bottom spikes, 8 px above the bottom, and hits a trap there, when one move of 0.1 px of gravity takes its bottom edge to 482.1 + 10, past 500 − 8', () => {
    const ball: Ball = givenABall({
      position: aPoint(150, 482),
      radius: 10,
      gravity: 0.1,
    });
    ball.hitsTrap = jest.fn();

    ball.move(onTheBoard());

    expect(ball.position.y).toBe(500 - 8 - 10);
    expect(ball.hitsTrap).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      side: 'left',
      from: 12,
      velocity: -5,
      steer: (ball: Ball): void => ball.goLeft(),
      stoppedAt: 10,
    },
    {
      side: 'right',
      from: 288,
      velocity: 5,
      steer: (ball: Ball): void => ball.goRight(),
      stoppedAt: 300 - 10,
    },
  ])(
    'cannot leave the board through its $side side: it stops one radius from it, at x $stoppedAt',
    ({from, velocity, steer, stoppedAt}) => {
      const ball: Ball = givenABall({position: aPoint(from, 100), radius: 10});
      ball.velocity.x = velocity;
      steer(ball);

      ball.move(onTheBoard());

      expect(ball.position.x).toBe(stoppedAt);
    },
  );

  it('loses its sideways speed against a board edge, so it leaves it as soon as it is steered away', () => {
    const ball: Ball = givenABall({
      position: aPoint(12, 100),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.x = -6.5;
    ball.goLeft();
    ball.move(onTheBoard());

    ball.goRight();
    ball.move(onTheBoard());

    expect(ball.position.x).toBeCloseTo(10 + 1.3);
  });

  it.each([
    {
      side: 'left',
      going: 'right',
      from: 85,
      velocity: 6.5,
      steer: (ball: Ball): void => ball.goRight(),
      stoppedAt: 100 - 10,
    },
    {
      side: 'right',
      going: 'left',
      from: 215,
      velocity: -6.5,
      steer: (ball: Ball): void => ball.goLeft(),
      stoppedAt: 200 + 10,
    },
  ])(
    'is stopped one radius from the $side side of a 100 px wide platform at x 100 while going $going, at x $stoppedAt, and loses its sideways speed',
    ({from, velocity, steer, stoppedAt}) => {
      const platform: BasicPlatform = givenAPlatform({
        position: aPoint(100, 100),
        speed: 0,
      });
      const ball: Ball = givenABall({position: aPoint(from, 105), radius: 10});
      ball.velocity.x = velocity;
      steer(ball);

      ball.move(onTheBoard(platform));

      expect(ball.position.x).toBe(stoppedAt);
      expect(ball.velocity.x).toBe(0);
    },
  );

  it('falls 0.1 × n(n + 1) / 2 px in n moves from rest at a gravity of 0.1, so 9.1 px in 13 moves, above a platform rising 3 px a move, lands on it in the 14th at 1.4 px a move and bounces up with the platform speed and its own times a bounce of 1: 3 + 1.4 px, less 0.1 of gravity', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: -3,
      bounce: 1,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 80),
      radius: 10,
      gravity: 0.1,
    });

    moveTimes(ball, 13, platform);
    expect(ball.position.y).toBeCloseTo(89.1);
    ball.move(onTheBoard(platform));
    expect(ball.position.y).toBe(90);

    ball.move(onTheBoard());
    expect(ball.position.y).toBeCloseTo(90 - (3 + 1.4 - 0.1));
  });

  it(`settles on the platform when it would bounce back slower than ${SETTLE_SPEED} px a move: landing at 1.4 px a move with a bounce of 0.25 is 0.35 px a move, so it rises with the platform, 3 px a move less 0.1 of gravity`, () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: -3,
      bounce: 0.25,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 80),
      radius: 10,
      gravity: 0.1,
    });

    moveTimes(ball, 14, platform);
    ball.move(onTheBoard());

    expect(ball.position.y).toBeCloseTo(90 - (3 - 0.1));
  });

  it.each([
    {side: 'left', from: 98, corner: 100, outwards: -1, pastAt: 100 - 10},
    {side: 'right', from: 202, corner: 200, outwards: 1, pastAt: 200 + 10},
  ])(
    'bounces off the $side corner of a platform when its centre is past the edge, one radius from the corner, is kicked outwards by the corner kick of 0.5 px a move, and falls past it, beyond x $pastAt after 30 moves',
    ({from, corner, outwards, pastAt}) => {
      const platform: BasicPlatform = givenAPlatform({
        position: aPoint(100, 100),
        speed: 0,
        cornerKick: 0.5,
      });
      const ball: Ball = givenABall({position: aPoint(from, 91), radius: 10});

      ball.move(onTheBoard(platform));
      const afterHit: Point = aPoint(ball.position.x, ball.position.y);
      expect(distanceBetween(afterHit, aPoint(corner, 100))).toBeCloseTo(10);
      expect(outwards * (afterHit.x - from)).toBeGreaterThan(0);

      ball.move(onTheBoard(platform));
      expect(ball.position.x).toBeCloseTo(afterHit.x + outwards * 0.5);

      moveTimes(ball, 30, platform);
      expect(outwards * (ball.position.x - pastAt)).toBeGreaterThan(0);
      expect(ball.position.y).toBeGreaterThan(100);
    },
  );

  it('hits a corner from the side, its centre 0.1 px above the top when it reaches it at x 207.9, steered left at 2.6 px a move, so it is put back at x 210, stops going sideways and falls on at 3 px a move (2.9 plus 0.1 of gravity), not lifted by the platform rising 3 px a move', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: -3,
      cornerKick: 0.5,
    });
    const ball: Ball = givenABall({
      position: aPoint(210.5, 96.9),
      radius: 10,
      gravity: 0.1,
    });
    ball.velocity = aVector(-1.3, 2.9);
    ball.goLeft();

    ball.move(onTheBoard(platform));

    expect(ball.position.x).toBeCloseTo(210);
    expect(ball.velocity.x).toBe(0);
    expect(ball.velocity.y).toBeCloseTo(3);
  });

  it('rolls off the right corner of a platform at 2 px a move without losing its sideways speed, slowed only by the air friction of 0.1 a move, past x 208 after 6 moves', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
    });
    const ball: Ball = givenABall({
      position: aPoint(198, 90),
      radius: 10,
      gravity: 0.1,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 0.1,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.x = 2.1;

    moveTimes(ball, 6, platform);

    expect(ball.velocity.x).toBeCloseTo(1.5);
    expect(ball.position.x).toBeGreaterThan(208);
  });

  it('keeps going right at 1 px a move when it falls onto the right corner from beside it, moving away from the platform: from (205.5, 91.6) to (206.5, 94.6), it is pushed out to x 208.4', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
    });
    const ball: Ball = givenABall({
      position: aPoint(205.5, 91.6),
      radius: 10,
      gravity: 0,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 0,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity = aVector(1, 3);

    ball.move(onTheBoard(platform));

    expect(ball.position.x).toBeCloseTo(208.4, 1);
    expect(ball.velocity.x).toBe(1);
  });

  it('keeps the kick from a corner after the player lets go of the keys, and it fades', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
      cornerKick: 0.5,
    });
    const ball: Ball = givenABall({position: aPoint(98, 91), radius: 10});
    ball.move(onTheBoard(platform));
    ball.stopHorizontal();

    const before: number = ball.position.x;
    ball.move(onTheBoard());
    const firstStep: number = before - ball.position.x;
    const afterFirst: number = ball.position.x;
    ball.move(onTheBoard());
    const secondStep: number = afterFirst - ball.position.x;

    expect(firstStep).toBeCloseTo(0.5);
    expect(secondStep).toBeCloseTo(0.45);
  });

  it('climbs back onto the platform from a corner when steered toward it, already going 3.7 px a move, so 5 px in this move', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
    });
    const ball: Ball = givenABall({
      position: aPoint(98, 91),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.x = 3.7;
    ball.goRight();

    ball.move(onTheBoard(platform));

    expect(ball.position.x).toBeCloseTo(103);
    expect(ball.position.y).toBe(90);
  });

  it('lands hard once, telling the platform, when it falls from 100 px above onto a platform rising 3 px a move, not again on the small rebounds while it rests there', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 400),
      speed: -3,
    });
    const ball: Ball = givenABall({position: aPoint(150, 300), radius: 10});
    platform.landed = jest.fn();

    for (let move = 0; move < 60; move++) {
      platform.move();
      ball.move(onTheBoard(platform));
    }

    expect(platform.landed).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['tells', 1.95, 2.05, 'at or over', 1],
    ['does not tell', 1.8, 1.9, 'under', 0],
  ])(
    `%s the platform it landed hard when it lands at %d px a move plus a move of 0.1 px of gravity, %d px a move, %s ${HARD_BOUNCE_SPEED}, measured against the platform`,
    (
      _tells: string,
      fallSpeed: number,
      _landingSpeed: number,
      _comparedTo: string,
      told: number,
    ) => {
      const platform: BasicPlatform = givenAPlatform({
        position: aPoint(100, 100),
        speed: 0,
      });
      const ball: Ball = givenABall({
        position: aPoint(150, 89),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity.y = fallSpeed;
      platform.landed = jest.fn();

      ball.move(onTheBoard(platform));

      expect(ball.position.y).toBe(90);
      expect(platform.landed).toHaveBeenCalledTimes(told);
    },
  );

  it('does not tell the platform it landed hard when it hits the side of a platform, however fast it falls', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
    });
    const ball: Ball = givenABall({position: aPoint(90, 102), radius: 10});
    ball.velocity.y = 3;
    ball.goRight();
    platform.landed = jest.fn();

    ball.move(onTheBoard(platform));

    expect(ball.position.x).toBe(100 - 10);
    expect(platform.landed).not.toHaveBeenCalled();
  });

  it('lands on a platform it would pass in one move, falling 10 px a move (9.9 plus 0.1 of gravity) against a platform rising 3 px a move, which would take its centre 1 px below the platform top, and bounces back by a quarter', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 103),
      speed: -3,
      bounce: 0.25,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 91),
      radius: 10,
      gravity: 0.1,
    });
    ball.velocity.y = 9.9;

    platform.move();
    ball.move(onTheBoard(platform));

    expect(ball.position.y).toBe(90);
    expect(ball.velocity.y).toBeCloseTo(-3 - 10 * 0.25);
  });

  it('bounces off a corner it would pass in one move, falling 13 px a move (12.9 plus 0.1 of gravity), back by a quarter', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
      bounce: 0.25,
    });
    const ball: Ball = givenABall({
      position: aPoint(95, 88),
      radius: 10,
      gravity: 0.1,
    });
    ball.velocity.y = 12.9;

    ball.move(onTheBoard(platform));

    expect(distanceBetween(ball.position, aPoint(100, 100))).toBeCloseTo(10);
    expect(ball.position.y).toBeLessThan(100);
    expect(ball.velocity.y).toBeCloseTo(-13 * 0.25);
  });

  it('bounces back by the bounce of the platform it lands on: 0.5 of 10 px a move, against a platform at rest', () => {
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 100),
      speed: 0,
      bounce: 0.5,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 85),
      radius: 10,
      gravity: 0.1,
    });
    ball.velocity.y = 9.9;

    ball.move(onTheBoard(platform));

    expect(ball.position.y).toBe(90);
    expect(ball.velocity.y).toBeCloseTo(-5);
  });

  it("does not bounce off a sticky platform of bounce 0: it lands at 10 px a move and goes on at the platform's speed, rising 3 px a move", () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 103),
      speed: -3,
      bounce: 0,
    });
    const ball: Ball = givenABall({
      position: aPoint(150, 85),
      radius: 10,
      gravity: 0.1,
    });
    ball.velocity.y = 9.9;

    platform.move();
    ball.move(onTheBoard(platform));

    expect(ball.position.y).toBe(90);
    expect(ball.velocity.y).toBeCloseTo(-3);
  });

  it("rolls off the edge of a sticky platform it rides while steered towards it, at the platform's top speed of 2.6 px a move, without stopping there", () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 300),
      speed: -3,
      topSpeedShare: 0.4,
    });
    const ball: Ball = givenABall({
      position: aPoint(185, 289.9),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.x = 2.6;
    ball.goRight();
    const steps: number[] = [];

    for (let move = 0; move < 12; move++) {
      const before: number = ball.position.x;
      platform.move();
      ball.move(onTheBoard(platform));
      steps.push(ball.position.x - before);
    }

    expect(ball.position.x).toBeGreaterThan(200 + ball.radius);
    expect(steps.every(step => step > 2)).toBe(true);
  });

  it('is braked on a sticky platform with a top speed share of 0.4 down to 2.6 px a move, by 1.3 + 0.6 a move, though steered on the same way at 6.5', () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(0, 300),
      speed: 0,
      friction: 0.6,
      topSpeedShare: 0.4,
    });
    platform.width = 300;
    const ball: Ball = givenABall({
      position: aPoint(20, 289.9),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.velocity.x = 6.5;
    ball.goRight();
    const speeds: number[] = [];

    for (let move = 0; move < 5; move++) {
      ball.move(onTheBoard(platform));
      speeds.push(ball.velocity.x);
    }

    expect(speeds).toEqual(
      [6.5, 4.6, 2.7, 2.6, 2.6].map(speed => expect.closeTo(speed)),
    );
  });

  it('slides on along an ice platform of friction -0.96 when let go at 6.5 px a move, slowing by only 1.3 - 0.96 a move', () => {
    const platform: IcePlatform = givenAnIcePlatform({
      position: aPoint(0, 300),
      speed: 0,
      friction: -0.96,
    });
    platform.width = 300;
    const ball: Ball = givenABall({
      position: aPoint(20, 289.9),
      radius: 10,
      sideways: {
        topSpeed: 6.5,
        acceleration: 1.3,
        airFriction: 1.3,
        minimalUserControlShare: 0.15,
      },
    });
    ball.goRight();
    ball.velocity.x = 6.5;
    ball.move(onTheBoard(platform));
    ball.stopHorizontal();
    const speeds: number[] = [];

    for (let move = 0; move < 4; move++) {
      ball.move(onTheBoard(platform));
      speeds.push(ball.velocity.x);
    }

    expect(speeds).toEqual(
      [6.16, 5.82, 5.48, 5.14].map(speed => expect.closeTo(speed)),
    );
  });

  it("gets only the sticky platform's corner kick of 0.1 px a move from its corner", () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 100),
      speed: 0,
      cornerKick: 0.1,
    });
    const ball: Ball = givenABall({position: aPoint(202, 91), radius: 10});

    ball.move(onTheBoard(platform));

    expect(ball.kickX).toBeCloseTo(0.1);
  });

  it("rides a sticky platform rising 3 px a move, its bottom on the platform's top after every move", () => {
    const platform: StickyPlatform = givenAStickyPlatform({
      position: aPoint(100, 400),
      speed: -3,
      bounce: 0,
    });
    const ball: Ball = givenABall({position: aPoint(150, 389.9), radius: 10});
    const gaps: number[] = [];

    for (let move = 0; move < 20; move++) {
      platform.move();
      ball.move(onTheBoard(platform));
      gaps.push(
        Math.round(platform.position.y - (ball.position.y + ball.radius)),
      );
    }

    expect(gaps).toEqual(Array(20).fill(0));
  });

  describe('under a ceiling of bounce 0.5, its underside at y 5', () => {
    it('is stopped by it when rising: at 4 px a move (less 0.1 of gravity) from y 17, its top would reach 3.1, so it is put back at 15, falling at half its speed, 1.95 px a move', () => {
      const ball: Ball = givenABall({
        position: aPoint(150, 17),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity = aVector(0, -4);

      ball.move([new TopGate(0.5)]);

      expect(ball.position).toEqual(aPoint(150, 15));
      expect(ball.velocity.y).toBeCloseTo(1.95);
    });

    it('lets it fall in from above, unchanged: from y −5 at 2.9 px a move plus 0.1 of gravity, to −2', () => {
      const ball: Ball = givenABall({
        position: aPoint(150, -5),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity = aVector(0, 2.9);

      ball.move([new TopGate(0.5)]);

      expect(ball.position.y).toBeCloseTo(-2);
      expect(ball.velocity.y).toBeCloseTo(3);
    });
  });

  it('lands on a platform rising from the bottom, whenever that platform sets off while it falls', () => {
    const fellThrough: number[] = [];
    for (let setOff = 0; setOff <= 60; setOff++) {
      const platform: BasicPlatform = givenAPlatform({
        position: aPoint(100, 500),
        speed: -3,
      });
      const ball: Ball = givenABall({position: aPoint(150, 30), radius: 10});
      for (
        let move = 0;
        move < 200 &&
        ball.velocity.y >= 0 &&
        ball.position.y <= platform.position.y;
        move++
      ) {
        if (move >= setOff) {
          platform.move();
        }
        ball.move(onTheBoard(platform));
      }
      if (ball.position.y > platform.position.y) {
        fellThrough.push(setOff);
      }
    }

    expect(fellThrough).toEqual([]);
  });

  describe('fast, as soon as a glass platform rising 3 px a move would shatter under it at 6 px a move', () => {
    it.each([
      ['standing still', 0, false],
      ['falling 2.9 px a move, 5.9 against the platforms', 2.9, false],
      ['falling 3 px a move, 6 against the platforms', 3, true],
      ['rising 7 px a move', -7, false],
    ])(
      'is fast %s: %s',
      (_description: string, fallSpeed: number, fast: boolean) => {
        const ball: Ball = givenABall({
          position: aPoint(150, 30),
          radius: 10,
          platformSpeed: -3,
          shatterSpeed: 6,
        });
        ball.velocity.y = fallSpeed;

        expect(ball.fast).toBe(fast);
      },
    );
  });

  describe('on glass that breaks at 5 px a move, slowing the ball by 0.2', () => {
    function givenGlassAt100(
      material: Partial<GlassMaterial> = {},
    ): GlassPlatform {
      const glass: GlassPlatform = givenAGlassPlatform({
        position: aPoint(100, 100),
        speed: 0,
        breakSpeed: 5,
        breakSlowdown: 0.2,
        ...material,
      });
      glass.broken = jest.fn();
      return glass;
    }

    it('shatters the glass when it lands at 5 px a move (4.9 plus a move of gravity), and goes on through it, 20 % slower: 4 px a move', () => {
      const glass: GlassPlatform = givenGlassAt100();
      const ball: Ball = givenABall({
        position: aPoint(150, 88),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity.y = 4.9;
      glass.landed = jest.fn();

      ball.move(onTheBoard(glass));

      expect(glass.broken).toHaveBeenCalledWith(glass, BreakCause.Impact);
      expect(ball.position.y).toBeCloseTo(93);
      expect(ball.velocity.y).toBeCloseTo(4);
      expect(glass.landed).not.toHaveBeenCalled();
    });

    it('measures the landing against the glass: 3.9 px a move onto glass rising 1.1 px a move is 5 px a move with 0.1 of gravity, enough to shatter it', () => {
      const glass: GlassPlatform = givenAGlassPlatform({
        position: aPoint(100, 101.1),
        speed: -1.1,
        breakSpeed: 5,
      });
      glass.broken = jest.fn();
      const ball: Ball = givenABall({
        position: aPoint(150, 88),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity.y = 3.9;

      glass.move();
      ball.move(onTheBoard(glass));

      expect(glass.broken).toHaveBeenCalled();
    });

    it('lands and bounces on the glass when it lands slower, at 2 px a move (1.9 plus 0.1 of gravity), back by its bounce of 0.5, and takes 2 / 5 of its hit points and one contact of 30', () => {
      const glass: GlassPlatform = givenGlassAt100({
        bounce: 0.5,
        crackingDurationTicks: 30,
      });
      const ball: Ball = givenABall({
        position: aPoint(150, 89),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity.y = 1.9;
      glass.landed = jest.fn();

      ball.move(onTheBoard(glass));

      expect(glass.broken).not.toHaveBeenCalled();
      expect(glass.hitPoints).toBeCloseTo(1 - 2 / 5 - 1 / 30);
      expect(ball.position.y).toBe(90);
      expect(ball.velocity.y).toBeCloseTo(-2 * 0.5);
      expect(glass.landed).toHaveBeenCalledTimes(1);
    });

    it('shatters cracked glass from a landing slower than 5 px a move: 3 px a move takes 0.6, more than the 0.5 left after 15 contacts of 30', () => {
      const glass: GlassPlatform = givenGlassAt100({crackingDurationTicks: 30});
      for (let contact = 0; contact < 15; contact++) {
        glass.land(0);
      }
      const ball: Ball = givenABall({
        position: aPoint(150, 88),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity.y = 2.9;

      ball.move(onTheBoard(glass));

      expect(glass.broken).toHaveBeenCalledWith(glass, BreakCause.Impact);
      expect(ball.position.y).toBeCloseTo(91);
      expect(ball.velocity.y).toBeCloseTo(3 * 0.8);
    });

    it(`does no impact damage to the glass when it lands slower than ${HARD_BOUNCE_SPEED} px a move: 1.5 px a move (1.4 plus 0.1 of gravity) takes only one contact of 30`, () => {
      const glass: GlassPlatform = givenGlassAt100({crackingDurationTicks: 30});
      const ball: Ball = givenABall({
        position: aPoint(150, 89),
        radius: 10,
        gravity: 0.1,
      });
      ball.velocity.y = 1.4;

      ball.move(onTheBoard(glass));

      expect(glass.hitPoints).toBeCloseTo(1 - 1 / 30);
    });

    it('wears the glass out when it rests on it: breaks it from its cracks within 30 moves, for a crack time of 30 ticks', () => {
      const glass: GlassPlatform = givenGlassAt100({
        bounce: 0,
        crackingDurationTicks: 30,
      });
      const ball: Ball = givenABall({
        position: aPoint(150, 90),
        radius: 10,
        gravity: 0.1,
      });

      moveTimes(ball, 30, glass);

      expect(glass.broken).toHaveBeenCalledWith(glass, BreakCause.Cracked);
    });

    it('takes the friction of the glass it lands on, like a solid: 1.3 + 0.5 px a move of braking for a friction of 0.5', () => {
      const glass: GlassPlatform = givenAGlassPlatform({
        position: aPoint(100, 100),
        speed: 0,
        friction: 0.5,
      });
      const ball: Ball = givenABall({
        position: aPoint(150, 89.9),
        radius: 10,
        sideways: {
          topSpeed: 6.5,
          acceleration: 1.3,
          airFriction: 1.3,
          minimalUserControlShare: 0.15,
        },
      });
      ball.velocity.x = 6.5;

      moveTimes(ball, 1, glass);
      moveTimes(ball, 1, glass);

      expect(ball.velocity.x).toBeCloseTo(6.5 - 1.3 - (1.3 + 0.5));
    });

    it('is stopped by the side of the glass, however fast it falls, and neither breaks nor cracks it', () => {
      const glass: GlassPlatform = givenGlassAt100();
      const ball: Ball = givenABall({position: aPoint(90, 102), radius: 10});
      ball.velocity.y = 8;
      ball.goRight();

      ball.move(onTheBoard(glass));

      expect(ball.position.x).toBe(100 - 10);
      expect(glass.broken).not.toHaveBeenCalled();
      expect(glass.hitPoints).toBe(1);
    });
  });

  describe('on fire, its fall slowed by 0.3 at each platform it explodes', () => {
    function givenABurningBall(position: Point): Ball {
      const ball: Ball = givenABall({
        position,
        radius: 10,
        gravity: 0.1,
        explodeSlowdown: 0.3,
      });
      ball.fire.start(10);
      return ball;
    }

    function givenAPlatformAt100(): BasicPlatform {
      const platform: BasicPlatform = givenAPlatform({
        position: aPoint(100, 100),
        speed: 0,
      });
      platform.exploded = jest.fn();
      platform.landed = jest.fn();
      return platform;
    }

    it('explodes a platform it lands on at 5 px a move (4.9 plus 0.1 of gravity) and goes on through it, 30 % slower: 3.5 px a move', () => {
      const platform: BasicPlatform = givenAPlatformAt100();
      const ball: Ball = givenABurningBall(aPoint(150, 88));
      ball.velocity.y = 4.9;

      ball.move(onTheBoard(platform));

      expect(platform.exploded).toHaveBeenCalledWith(platform);
      expect(ball.position.y).toBeCloseTo(93);
      expect(ball.velocity.y).toBeCloseTo(3.5);
      expect(platform.landed).not.toHaveBeenCalled();
    });

    it('explodes a platform whose side it touches, and goes on sideways where it moved, its sideways speed kept', () => {
      const platform: BasicPlatform = givenAPlatformAt100();
      const ball: Ball = givenABurningBall(aPoint(90, 102));
      ball.velocity.x = 3;
      ball.goRight();

      ball.move(onTheBoard(platform));

      expect(platform.exploded).toHaveBeenCalledTimes(1);
      expect(ball.position.x).toBeGreaterThan(100 - 10);
      expect(ball.velocity.x).toBeGreaterThan(0);
    });

    it('explodes a platform at whose corner it lands, without a corner kick', () => {
      const platform: BasicPlatform = givenAPlatformAt100();
      const ball: Ball = givenABurningBall(aPoint(95, 88));
      ball.velocity.y = 4.9;

      ball.move(onTheBoard(platform));

      expect(platform.exploded).toHaveBeenCalledTimes(1);
      expect(ball.kickX).toBe(0);
    });

    it('explodes glass it lands on softly, at 2 px a move, below the 5 px a move that would shatter it, and neither cracks nor shatters it', () => {
      const glass: GlassPlatform = givenAGlassPlatform({
        position: aPoint(100, 100),
        speed: 0,
        breakSpeed: 5,
      });
      glass.exploded = jest.fn();
      glass.broken = jest.fn();
      const ball: Ball = givenABurningBall(aPoint(150, 88));
      ball.velocity.y = 1.9;

      ball.move(onTheBoard(glass));

      expect(glass.exploded).toHaveBeenCalledWith(glass);
      expect(glass.broken).not.toHaveBeenCalled();
      expect(glass.hitPoints).toBe(1);
      expect(ball.velocity.y).toBeCloseTo(2 * 0.7);
    });

    it('lands on a platform again once the fire is out', () => {
      const platform: BasicPlatform = givenAPlatformAt100();
      const ball: Ball = givenABurningBall(aPoint(150, 88));
      ball.fire.stop();
      ball.velocity.y = 4.9;

      ball.move(onTheBoard(platform));

      expect(platform.exploded).not.toHaveBeenCalled();
      expect(ball.position.y).toBe(90);
    });

    it('still picks up a pickup it touches', () => {
      const ball: Ball = givenABurningBall(aPoint(150, 100));
      const pickup: Pickup = {pickUp: jest.fn()};

      ball.onPickup(pickup);

      expect(pickup.pickUp).toHaveBeenCalledTimes(1);
    });

    it('still hits a trap at the bottom spikes', () => {
      const ball: Ball = givenABurningBall(aPoint(150, 482));
      ball.hitsTrap = jest.fn();

      ball.move(onTheBoard());

      expect(ball.hitsTrap).toHaveBeenCalled();
    });
  });

  it('picks up a pickup it touches and goes on through it, its position and speed unchanged', () => {
    const ball: Ball = givenABall({position: aPoint(150, 100), radius: 10});
    ball.velocity.y = 2;
    const pickup: Pickup = {pickUp: jest.fn()};

    ball.onPickup(pickup);

    expect(pickup.pickUp).toHaveBeenCalledTimes(1);
    expect(ball).toMatchObject({position: aPoint(150, 100), velocity: {y: 2}});
  });

  it('accepts a visitor as a ball', () => {
    const ball: Ball = givenABall({position: aPoint(150, 30), radius: 10});
    const visitor: BoardVisitor = givenABoardVisitor();

    ball.accept(visitor);

    expect(visitor.visitBall).toHaveBeenCalledWith(ball);
    expect(visitor.visitPlatform).not.toHaveBeenCalled();
  });
});
