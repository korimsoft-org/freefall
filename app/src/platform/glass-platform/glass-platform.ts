import type { Point } from '../../geometry/geometry';
import type { BoardVisitor } from '../../renderer/board-visitor';
import { CollisionZoneKind, type CollisionRect } from '../../collision/collision-zones';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH, type Platform } from '../platform';
import { PlatformKind } from '../platform-kind';
import type { BreakablePlatform } from '../breakable-platform';
import { GLASS_CRACKS } from './glass-cracks';
import type { SolidMaterial } from '../solid-material';

export type GlassMaterial = SolidMaterial & {
    breakSpeed: number,
    breakSlowdown: number,
    crackingDurationTicks: number,
};

export class GlassPlatform implements BreakablePlatform {
    readonly kind = PlatformKind.Glass;
    position: Point;
    previousPosition: Point;
    width = PLATFORM_WIDTH;
    height = PLATFORM_HEIGHT;
    speed: number;
    friction: number;
    bounce: number;
    topSpeedShare: number;
    cornerKick: number;
    readonly breakSpeed: number;
    readonly breakSlowdown: number;
    private readonly crackingDurationTicks: number;
    private crackedTicks?: number;
    private shattered = false;
    overTop: (platform: Platform) => void = () => {};
    landed: (platform: Platform) => void = () => {};
    broken: (platform: Platform) => void = () => {};

    constructor(position: Point, speed: number, material: GlassMaterial) {
        this.position = { ...position };
        this.previousPosition = { ...position };
        this.speed = speed;
        this.friction = material.friction;
        this.bounce = material.bounce;
        this.topSpeedShare = material.topSpeedShare;
        this.cornerKick = material.cornerKick;
        this.breakSpeed = material.breakSpeed;
        this.breakSlowdown = material.breakSlowdown;
        this.crackingDurationTicks = material.crackingDurationTicks;
    }

    get crackStage(): number {
        if (this.crackedTicks === undefined) {
            return 0;
        }
        const stages: number = GLASS_CRACKS.length;
        return 1 + Math.min(stages - 1, Math.floor(this.crackedTicks * stages / this.crackingDurationTicks));
    }

    crack(): void {
        this.crackedTicks ??= 0;
    }

    shatter(): void {
        if (this.shattered) {
            return;
        }
        this.shattered = true;
        this.broken(this);
    }

    move(): void {
        this.previousPosition = this.position;
        this.position = { x: this.position.x, y: this.position.y + this.speed };
        if (this.crackedTicks !== undefined) {
            this.crackedTicks++;
            if (this.crackedTicks >= this.crackingDurationTicks) {
                this.shatter();
                return;
            }
        }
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
        visitor.onBreakable(this, contact);
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitGlassPlatform(this);
    }
}
