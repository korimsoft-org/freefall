import {aPoint} from 'korimsoft-korimath';
import {reachesTheTopGate, Wormhole, type WrappingBall} from './wormhole';
import {GATE_LINE_THICKNESS} from './wormhole-gate-shapes';

const BOARD_HEIGHT = 500;
const RADIUS = 10;

function givenABallAt(y: number, previousY: number): WrappingBall {
  return {
    position: aPoint(40, y),
    previousPosition: aPoint(38, previousY),
    radius: RADIUS,
  };
}

describe('Wormhole', () => {
  it.each([
    {where: 'wholly below the bottom', y: 511, fallenThrough: true},
    {where: 'partly below the bottom', y: 510, fallenThrough: false},
    {where: 'wholly above the top', y: -11, fallenThrough: false},
  ])(
    'says $fallenThrough to a ball $where of the 500 high board (its centre at $y, radius 10) having fallen through',
    ({y, fallenThrough}) => {
      const wormhole: Wormhole = new Wormhole(BOARD_HEIGHT);

      expect(wormhole.hasFallenThrough(givenABallAt(y, y - 5))).toBe(
        fallenThrough,
      );
    },
  );

  it('carries a ball of radius 10 up by the 500 high board and its own 20, from 511 to -9, its previous position too', () => {
    const wormhole: Wormhole = new Wormhole(BOARD_HEIGHT);
    const ball: WrappingBall = givenABallAt(511, 505);

    wormhole.carryToTop(ball);

    expect([ball.position, ball.previousPosition]).toEqual([
      aPoint(40, -9),
      aPoint(38, -15),
    ]);
  });
});

describe('reachesTheTopGate', () => {
  it.each([
    {platformTop: 25.5, reaches: false},
    {platformTop: 24.5, reaches: true},
  ])(
    `is $reaches for a platform with its top at $platformTop, where a ball of radius 10 resting on it would have its top at $platformTop − 20, against the ${GATE_LINE_THICKNESS} px gate line`,
    ({platformTop, reaches}) => {
      expect(reachesTheTopGate(platformTop, RADIUS)).toBe(reaches);
    },
  );
});
