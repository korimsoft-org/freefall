import {Life, LIFE_HEIGHT, LIFE_WIDTH} from './life';
import type {BoardVisitor} from '../../renderer/board-visitor';
import {ItemKind, type ItemTarget} from '../item';
import {givenAPlatform, type BasicPlatform} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';
import {givenABoardVisitor} from '../../test/fixtures/visitors';

function givenALifeOn(platform: BasicPlatform, offsetX: number): Life {
  return new Life(platform, offsetX);
}

describe('Life', () => {
  it('is an 18 × 16 px heart', () => {
    expect([LIFE_WIDTH, LIFE_HEIGHT]).toEqual([18, 16]);
  });

  it('is of the life kind', () => {
    const life: Life = givenALifeOn(
      givenAPlatform({position: aPoint(100, 200), speed: 0}),
      0,
    );

    expect(life.kind).toBe(ItemKind.Life);
  });

  it('gives its target one life', () => {
    const life: Life = givenALifeOn(
      givenAPlatform({position: aPoint(100, 200), speed: 0}),
      0,
    );
    const target: ItemTarget = {
      gainLife: jest.fn(),
      igniteBall: jest.fn(),
      openWormhole: jest.fn(),
    };

    life.applyTo(target);

    expect(target.gainLife).toHaveBeenCalledTimes(1);
    expect(target.igniteBall).not.toHaveBeenCalled();
  });

  it('accepts a visitor as a life', () => {
    const life: Life = givenALifeOn(
      givenAPlatform({position: aPoint(100, 200), speed: 0}),
      0,
    );
    const visitor: BoardVisitor = givenABoardVisitor();

    life.accept(visitor);

    expect(visitor.visitLife).toHaveBeenCalledWith(life);
    expect(visitor.visitFireball).not.toHaveBeenCalled();
  });
});
