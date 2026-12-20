import {aPoint} from 'korimsoft-korimath';
import {aSize} from '../geometry/size';
import {givenABoardVisitor} from '../test/fixtures/visitors';
import type {BoardVisitor} from '../renderer/board-visitor';
import {WARP_GLOW_TICKS, WarpGlow} from './warp-glow';

const RISE = -3;

function givenAGlow(): WarpGlow {
  return new WarpGlow({
    position: aPoint(40, 20),
    size: aSize(100, 10),
    speed: RISE,
  });
}

describe('WarpGlow', () => {
  it('starts at full strength where the area is, not done', () => {
    const glow: WarpGlow = givenAGlow();

    expect([
      glow.position,
      glow.previousPosition,
      glow.alpha,
      glow.done,
    ]).toEqual([aPoint(40, 20), aPoint(40, 20), 1, false]);
  });

  it('rises with the area by its speed of 3 px a tick: from y 20 to y 17', () => {
    const glow: WarpGlow = givenAGlow();

    glow.move();

    expect([glow.previousPosition, glow.position]).toEqual([
      aPoint(40, 20),
      aPoint(40, 17),
    ]);
  });

  it.each([
    {moves: WARP_GLOW_TICKS / 4, alpha: 0.75},
    {moves: WARP_GLOW_TICKS / 2, alpha: 0.5},
    {moves: WARP_GLOW_TICKS - 1, alpha: 0.25},
  ])(
    'fades in four steps over $moves of WARP_GLOW_TICKS moves: $alpha',
    ({moves, alpha}) => {
      const glow: WarpGlow = givenAGlow();

      for (let i = 0; i < moves; i++) {
        glow.move();
      }

      expect([glow.alpha, glow.done]).toEqual([alpha, false]);
    },
  );

  it('is done after WARP_GLOW_TICKS moves', () => {
    const glow: WarpGlow = givenAGlow();

    for (let i = 0; i < WARP_GLOW_TICKS; i++) {
      glow.move();
    }

    expect(glow.done).toBe(true);
  });

  it('is drawn as a warp glow', () => {
    const glow: WarpGlow = givenAGlow();
    const visitor: BoardVisitor = givenABoardVisitor();

    glow.accept(visitor);

    expect(visitor.visitWarpGlow).toHaveBeenCalledWith(glow);
  });
});
