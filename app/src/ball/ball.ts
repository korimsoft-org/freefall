import type { Point, Vector } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';
import { CollisionZoneKind, type CollisionCircle } from '../collision/collision-zones';
import type { Breakable, Collider, Pickup, Solid } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import { collide, type CollidingCircle } from '../collision/collide';
import { PassThrough } from './pass-through';
import { nextSidewaysSpeed, Steering, type SidewaysMotion } from './sideways';

export type BallConfig = {
    position: Point,
    radius: number,
    gravity: number,
    sideways: SidewaysMotion,
};

const BOUNCE = .25;
const EDGE_KICK = .5;
const KICK_FADE = .9;
// Resting on a rising platform, the ball rebounds slightly and touches it again only every move or two.
const GROUND_MOVES = 3;
export const HARD_BOUNCE_SPEED = 2;

export class Ball implements BoardElement, CollidingCircle {
    position: Point;
    initialPosition: Point;
    previousPosition: Point;
    radius: number;
    gravity: number;
    sideways: SidewaysMotion;
    steering: Steering = Steering.None;
    velocity: Vector = { x: 0, y: 0 };
    // Separate from velocity.x, so a kick fades at its own pace, whatever the controls do.
    kickX = 0;
    platformFriction = 0;
    groundedMoves = 0;
    passThrough = new PassThrough();
    hitsTrap: () => void = () => {};
    bouncedHard: () => void = () => {};

    constructor({ position, radius, gravity, sideways }: BallConfig) {
        this.position = { ...position };
        this.initialPosition = { ...position };
        this.previousPosition = { ...position };
        this.radius = radius;
        this.gravity = gravity;
        this.sideways = sideways;
    }

    toInitialPosition(): void {
        this.position = { ...this.initialPosition };
        this.previousPosition = { ...this.initialPosition };
        this.steering = Steering.None;
        this.velocity = { x: 0, y: 0 };
        this.kickX = 0;
        this.groundedMoves = 0;
    }

    goLeft(): void {
        this.steering = Steering.Left;
    }

    goRight(): void {
        this.steering = Steering.Right;
    }

    stopHorizontal(): void {
        this.steering = Steering.None;
    }

    move(colliders: Collider[]): void {
        this.previousPosition = this.position;
        this.velocity.y += this.gravity;
        const platformFriction: number = this.groundedMoves > 0 ? this.platformFriction : 0;
        this.velocity.x = nextSidewaysSpeed(this.velocity.x, this.steering, platformFriction, this.sideways);
        this.groundedMoves = Math.max(this.groundedMoves - 1, 0);
        this.position = {
            x: this.position.x + this.velocity.x + this.kickX,
            y: this.position.y + this.velocity.y,
        };
        this.kickX *= KICK_FADE;
        collide(this, colliders);
    }

    getCollisionZone(): CollisionCircle {
        return {
            kind: CollisionZoneKind.Circle,
            path: { from: this.previousPosition, to: this.position },
            radius: this.radius,
            velocity: { x: this.velocity.x + this.kickX, y: this.velocity.y },
        };
    }

    onWall(contact: Contact): void {
        this.position = contact.position;
        this.velocity.x = 0;
        this.kickX = 0;
    }

    onSolid(solid: Solid, contact: Contact): void {
        this.position = contact.position;
        if (contact.side === 'top' || contact.corner) {
            const impactSpeed: number = this.velocity.y - solid.speed;
            this.velocity.y = solid.speed - Math.abs(this.velocity.y * BOUNCE);
            if (impactSpeed >= HARD_BOUNCE_SPEED) {
                this.bouncedHard();
            }
            this.platformFriction = solid.friction;
            this.groundedMoves = GROUND_MOVES;
        } else if (contact.side === 'left' || contact.side === 'right') {
            this.velocity.x = 0;
        }
        if (contact.corner) {
            this.kickX = (contact.side === 'left' ? -1 : 1) * EDGE_KICK;
        }
    }

    // A hard landing goes through the glass, slowed down, so the ball keeps the position it moved to.
    onBreakable(breakable: Breakable, contact: Contact): void {
        const landing: boolean = contact.side === 'top' || contact.corner !== undefined;
        if (landing && this.velocity.y - breakable.speed >= breakable.breakSpeed) {
            breakable.shatter();
            this.velocity.y *= 1 - breakable.breakSlowdown;
            return;
        }
        this.onSolid(breakable, contact);
        if (landing) {
            breakable.crack();
        }
    }

    // Only the bottom spikes stop the ball; it is put back at the start when it loses a life anyway.
    onTrap(contact: Contact): void {
        if (contact.side === 'bottom') {
            this.position = contact.position;
        }
        this.hitsTrap();
    }

    onPickup(pickup: Pickup): void {
        pickup.pickUp();
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitBall(this);
    }
}
