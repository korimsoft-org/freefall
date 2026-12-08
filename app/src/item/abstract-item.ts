import type { Point, Size } from '../geometry/geometry';
import type { BoardVisitor } from '../renderer/board-visitor';
import { CollisionZoneKind, type CollisionRect } from '../collision/collision-zones';
import type { CollisionVisitor } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import type { Carrier, Item, ItemKind, ItemTarget } from './item';
import { aPoint } from '../geometry/point';

export abstract class AbstractItem implements Item {
    abstract readonly kind: ItemKind;
    readonly carrier: Carrier;
    readonly offsetX: number;
    readonly width: number;
    readonly height: number;
    pickedUp: (item: Item) => void = () => {};

    constructor(carrier: Carrier, offsetX: number, size: Size) {
        this.carrier = carrier;
        this.offsetX = offsetX;
        this.width = size.width;
        this.height = size.height;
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
            height: this.height,
        };
    }

    collide(visitor: CollisionVisitor, contact: Contact): void {
        visitor.onPickup(this, contact);
    }

    pickUp(): void {
        this.pickedUp(this);
    }

    abstract applyTo(target: ItemTarget): void;

    abstract accept(visitor: BoardVisitor): void;

    private onTopOf(carrierPosition: Point): Point {
        return aPoint(carrierPosition.x + this.offsetX, carrierPosition.y - this.height);
    }
}
