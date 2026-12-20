import type {BoardVisitor} from '../../renderer/board-visitor';
import {type Carrier, ItemKind, type ItemTarget} from '../item';
import {AbstractItem} from '../abstract-item';
import {SWIRL} from './wormhole-item-shape';
import {aSize} from '../../geometry/size';

export const WORMHOLE_ITEM_WIDTH = SWIRL[0].length;
export const WORMHOLE_ITEM_HEIGHT = SWIRL.length;

export class WormholeItem extends AbstractItem {
  readonly kind = ItemKind.Wormhole;

  constructor(carrier: Carrier, offsetX: number) {
    super(carrier, offsetX, aSize(WORMHOLE_ITEM_WIDTH, WORMHOLE_ITEM_HEIGHT));
  }

  applyTo(target: ItemTarget): void {
    target.openWormhole();
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitWormhole(this);
  }
}
