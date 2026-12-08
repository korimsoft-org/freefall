import type { BoardVisitor } from '../../renderer/board-visitor';
import { type Carrier, ItemKind, type ItemTarget } from '../item';
import { AbstractItem } from '../abstract-item';
import { HEART } from './heart-shape';
import { aSize } from '../../geometry/size';

export const LIFE_WIDTH = HEART[0].length;
export const LIFE_HEIGHT = HEART.length;

export class Life extends AbstractItem {
    readonly kind = ItemKind.Life;

    constructor(carrier: Carrier, offsetX: number) {
        super(carrier, offsetX, aSize(LIFE_WIDTH, LIFE_HEIGHT));
    }

    applyTo(target: ItemTarget): void {
        target.gainLife();
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitLife(this);
    }
}
