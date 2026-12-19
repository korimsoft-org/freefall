import {aPoint, aVector} from 'korimsoft-korimath';
import type {Point, Vector} from 'korimsoft-korimath';
import type {BoardVisitor} from '../renderer/board-visitor';
import type {Random} from '../chance/random';
import {aSize} from '../geometry/size';
import {givenRolls} from '../test/fixtures/fixtures';
import {Debris, type DebrisMotion, type DebrisSource} from './debris';

class TestDebris extends Debris {
  accept(visitor: BoardVisitor): void {
    visitor.visitExplosion(this);
  }
}

const SOURCE_AT_100_200: DebrisSource = {
  position: aPoint(100, 200),
  size: aSize(100, 10),
  speed: -3,
};

const MOTION: DebrisMotion = {
  pieceCount: 4,
  variantCount: 3,
  lifeTicks: 8,
  spread: {lower: 1, upper: 3},
  lift: {lower: 0, upper: 2},
  gravity: 0.5,
};

function givenDebris(random: Random): TestDebris {
  return new TestDebris(SOURCE_AT_100_200, MOTION, random);
}

function moveOf(debris: Debris, piece: number): Vector {
  return aVector(
    debris.pieces[piece].previousPosition,
    debris.pieces[piece].position,
  );
}

describe('Debris', () => {
  it('breaks the 100 px source into its 4 pieces, one every 25 px across its middle row, 5 px down, each variant of 3 in turn', () => {
    const debris: TestDebris = givenDebris(givenRolls(0.5));

    expect(debris.pieces.map(piece => piece.position)).toEqual([
      aPoint(112.5, 205),
      aPoint(137.5, 205),
      aPoint(162.5, 205),
      aPoint(187.5, 205),
    ]);
    expect(debris.pieces.map(piece => piece.variant)).toEqual([0, 1, 2, 0]);
  });

  it('starts each piece where it was made, and remembers where it was before each move', () => {
    const debris: TestDebris = givenDebris(givenRolls(0.5));
    expect(debris.pieces[0].previousPosition).toEqual(aPoint(112.5, 205));

    const before: Point = debris.pieces[0].position;
    debris.move();

    expect(debris.pieces[0].previousPosition).toEqual(before);
    expect(debris.pieces[0].position).not.toEqual(before);
  });

  it('flings the first piece, 0.75 of the half width left of the middle, by a spread roll of 0 (1 px) to the left and by a lift roll of 1 (2 px) up from the speed of -3, then pulls it down by the gravity of 0.5 each move', () => {
    const debris: TestDebris = givenDebris(givenRolls(0, 1));

    debris.move();
    const firstMove: Vector = moveOf(debris, 0);
    debris.move();
    const secondMove: Vector = moveOf(debris, 0);

    expect(firstMove.x).toBeCloseTo(-0.75 * 1);
    expect(firstMove.y).toBeCloseTo(-3 - 2 + 0.5);
    expect(secondMove.x).toBeCloseTo(-0.75 * 1);
    expect(secondMove.y).toBeCloseTo(-3 - 2 + 0.5 + 0.5);
  });

  it('sends the pieces left of the middle to the left and the ones right of it to the right, as far for the same rolls', () => {
    const debris: TestDebris = givenDebris(givenRolls(0.5));

    debris.move();

    expect(moveOf(debris, 0).x).toBeCloseTo(-0.75 * 2);
    expect(moveOf(debris, 3).x).toBeCloseTo(0.75 * 2);
  });

  it('fades in 4 steps over its 8 ticks: 1, 0.75, 0.5 and 0.25, 2 moves each, and is done after 8', () => {
    const debris: TestDebris = givenDebris(givenRolls(0.5));
    const alphas: number[] = [];

    for (let move = 0; move < 8; move++) {
      alphas.push(debris.alpha);
      expect(debris.done).toBe(false);
      debris.move();
    }

    expect(alphas).toEqual([1, 1, 0.75, 0.75, 0.5, 0.5, 0.25, 0.25]);
    expect(debris.done).toBe(true);
  });
});
