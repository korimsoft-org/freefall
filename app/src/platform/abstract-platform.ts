import type { Point } from '../geometry/geometry';
import type { BoardVisitor } from '../renderer/board-visitor';
import { CollisionZoneKind, type CollisionRect } from '../collision/collision-zones';
import type { CollisionVisitor } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH, type Platform } from './platform';
import type { PlatformKind } from './platform-kind';
import type { SolidMaterial } from './solid-material';
import { aPoint } from '../geometry/point';

export abstract class AbstractPlatform implements Platform {
    abstract readonly kind: PlatformKind;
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
    exploded: (platform: Platform) => void = () => {};
    private hasExploded = false;

    constructor(position: Point, speed: number, material: SolidMaterial) {
        this.position = aPoint(position.x, position.y);
        this.previousPosition = aPoint(position.x, position.y);
        this.speed = speed;
        this.friction = material.friction;
        this.bounce = material.bounce;
        this.topSpeedShare = material.topSpeedShare;
        this.cornerKick = material.cornerKick;
    }

    move(): void {
        this.rise();
        this.leaveOverTop();
    }

    landedHard(): void {
        this.landed(this);
    }

    // The ball can touch it again before the game takes it off the board, and it explodes only once.
    explode(): void {
        if (this.hasExploded) {
            return;
        }
        this.hasExploded = true;
        this.exploded(this);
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

    abstract collide(visitor: CollisionVisitor, contact: Contact): void;

    abstract accept(visitor: BoardVisitor): void;

    protected rise(): void {
        this.previousPosition = this.position;
        this.position = aPoint(this.position.x, this.position.y + this.speed);
    }

    protected leaveOverTop(): void {
        if (this.position.y < 0) {
            this.overTop(this);
        }
    }
}
