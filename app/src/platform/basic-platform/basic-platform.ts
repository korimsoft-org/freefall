import type { Point } from '../../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../../renderer/board-visitor';
import { CollisionZoneKind, type CollisionRect } from '../../collision/collision-zones';
import type { Collider, CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';

export const BASIC_PLATFORM_WIDTH = 100;
export const BASIC_PLATFORM_HEIGHT = 10;
export const BASIC_PLATFORM_FRICTION = 0;

export class BasicPlatform implements BoardElement, Collider {
    position: Point;
    previousPosition: Point;
    width = BASIC_PLATFORM_WIDTH;
    height = BASIC_PLATFORM_HEIGHT;
    speed: number;
    friction = BASIC_PLATFORM_FRICTION;
    overTop: (platform: BasicPlatform) => void = () => {};

    constructor(position: Point, speed: number) {
        this.position = { ...position };
        this.previousPosition = { ...position };
        this.speed = speed;
    }

    move(): void {
        this.previousPosition = this.position;
        this.position = { x: this.position.x, y: this.position.y + this.speed };
        this.hitTop();
    }

    hitTop(): void {
        if (this.position.y < 0) {
            this.overTop(this);
        }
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
        visitor.onSolid(this, contact);
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitPlatform(this);
    }
}
