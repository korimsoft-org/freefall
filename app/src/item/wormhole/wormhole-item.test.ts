import {
  WormholeItem,
  WORMHOLE_ITEM_HEIGHT,
  WORMHOLE_ITEM_WIDTH,
} from './wormhole-item';
import type {BoardVisitor} from '../../renderer/board-visitor';
import {ItemKind, type ItemTarget} from '../item';
import {givenAPlatform} from '../../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';
import {givenABoardVisitor} from '../../test/fixtures/visitors';

function givenAWormholeItem(): WormholeItem {
  return new WormholeItem(
    givenAPlatform({position: aPoint(100, 200), speed: 0}),
    30,
  );
}

describe('WormholeItem', () => {
  it('is a 13 × 13 px swirl', () => {
    expect([WORMHOLE_ITEM_WIDTH, WORMHOLE_ITEM_HEIGHT]).toEqual([13, 13]);
  });

  it('sits on top of its platform: 13 px above y 200 and 30 px right of x 100', () => {
    expect(givenAWormholeItem().position).toEqual(aPoint(130, 187));
  });

  it('is of the wormhole kind', () => {
    expect(givenAWormholeItem().kind).toBe(ItemKind.Wormhole);
  });

  it("opens its target's wormhole, and neither gives a life nor sets the ball on fire", () => {
    const target: ItemTarget = {
      gainLife: jest.fn(),
      igniteBall: jest.fn(),
      openWormhole: jest.fn(),
    };

    givenAWormholeItem().applyTo(target);

    expect(target.openWormhole).toHaveBeenCalledTimes(1);
    expect(target.gainLife).not.toHaveBeenCalled();
    expect(target.igniteBall).not.toHaveBeenCalled();
  });

  it('accepts a visitor as a wormhole', () => {
    const item: WormholeItem = givenAWormholeItem();
    const visitor: BoardVisitor = givenABoardVisitor();

    item.accept(visitor);

    expect(visitor.visitWormhole).toHaveBeenCalledWith(item);
    expect(visitor.visitFireball).not.toHaveBeenCalled();
  });
});
