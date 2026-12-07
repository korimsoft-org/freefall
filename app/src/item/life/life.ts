import type { Point } from '../../geometry/geometry';
import type { BoardVisitor } from '../../renderer/board-visitor';
import { CollisionZoneKind, type CollisionRect } from '../../collision/collision-zones';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';
import { type Carrier, type Item, ItemKind, type ItemTarget } from '../item';
import { HEART } from './heart-shape';

export const LIFE_WIDTH = HEART[0].length;
export const LIFE_HEIGHT = HEART.length;

export class Life implements Item {
    readonly kind = ItemKind.Life;
    readonly carrier: Carrier;
    readonly offsetX: number;
    readonly width = LIFE_WIDTH;
    pickedUp: (item: Item) => void = () => {};

    constructor(carrier: Carrier, offsetX: number) {
        this.carrier = carrier;
        this.offsetX = offsetX;
    }

    get position(): Point {
        return this.onTopOf(this.carrier.position);
    }

    get previousPosition(): Point {
        return this.onTopOf(this.carrier.previousPosition);
    }

    getCollisionZone(): CollisionRect {
        return {
            kind: CollisionZoneKind.Rect,
            previousPosition: this.previousPosition,
            position: this.position,
            width: this.width,
            height: LIFE_HEIGHT,
        };
    }

    collide(visitor: CollisionVisitor, contact: Contact): void {
        visitor.onPickup(this, contact);
    }

    pickUp(): void {
        this.pickedUp(this);
    }

    applyTo(target: ItemTarget): void {
        target.gainLife();
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitLife(this);
    }

    private onTopOf(carrierPosition: Point): Point {
        return { x: carrierPosition.x + this.offsetX, y: carrierPosition.y - LIFE_HEIGHT };
    }
}
