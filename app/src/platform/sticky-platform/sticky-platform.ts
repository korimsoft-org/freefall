import type { Point } from '../../geometry/geometry';
import type { BoardVisitor } from '../../renderer/board-visitor';
import { CollisionZoneKind, type CollisionRect } from '../../collision/collision-zones';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH, type Platform } from '../platform';
import { PlatformKind } from '../platform-kind';
import type { SolidMaterial } from '../solid-material';

export class StickyPlatform implements Platform {
    readonly kind = PlatformKind.Sticky;
    position: Point;
    previousPosition: Point;
    width = PLATFORM_WIDTH;
    height = PLATFORM_HEIGHT;
    speed: number;
    friction: number;
    bounce: number;
    topSpeedShare: number;
    cornerKick: number;
    overTop: (platform: Platform) => void = () => {};
    landed: (platform: Platform) => void = () => {};

    constructor(position: Point, speed: number, material: SolidMaterial) {
        this.position = { ...position };
        this.previousPosition = { ...position };
        this.speed = speed;
        this.friction = material.friction;
        this.bounce = material.bounce;
        this.topSpeedShare = material.topSpeedShare;
        this.cornerKick = material.cornerKick;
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

    landedHard(): void {
        this.landed(this);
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
        visitor.visitStickyPlatform(this);
    }
}
