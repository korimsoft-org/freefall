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
  it('puts a ball wholly below the 500 high board (its centre at 511, radius 10) 520 higher, at -9, its previous position too, and says it carried it', () => {
    const wormhole: Wormhole = new Wormhole(BOARD_HEIGHT);
    const ball: WrappingBall = givenABallAt(511, 505);

    const carried: boolean = wormhole.carry(ball);

    expect(carried).toBe(true);
    expect([ball.position, ball.previousPosition]).toEqual([
      aPoint(40, -9),
      aPoint(38, -15),
    ]);
  });

  it.each([
    {where: 'partly below the bottom', y: 510},
    {where: 'wholly above the top', y: -11},
  ])(
    'leaves a ball $where (its centre at $y, radius 10) where it is, and says it did not carry it',
    ({y}) => {
      const wormhole: Wormhole = new Wormhole(BOARD_HEIGHT);
      const ball: WrappingBall = givenABallAt(y, y - 5);

      const carried: boolean = wormhole.carry(ball);

      expect(carried).toBe(false);
      expect([ball.position, ball.previousPosition]).toEqual([
        aPoint(40, y),
        aPoint(38, y - 5),
      ]);
    },
  );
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
