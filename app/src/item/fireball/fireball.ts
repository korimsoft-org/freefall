import type { BoardVisitor } from '../../renderer/board-visitor';
import { type Carrier, ItemKind, type ItemTarget } from '../item';
import { AbstractItem } from '../abstract-item';
import { FLAME } from './flame-shape';
import { aSize } from '../../geometry/size';

export const FIREBALL_WIDTH = FLAME[0].length;
export const FIREBALL_HEIGHT = FLAME.length;

export class Fireball extends AbstractItem {
    readonly kind = ItemKind.Fireball;

    constructor(carrier: Carrier, offsetX: number) {
        super(carrier, offsetX, aSize(FIREBALL_WIDTH, FIREBALL_HEIGHT));
    }

    applyTo(target: ItemTarget): void {
        target.igniteBall();
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitFireball(this);
    }
}
