import type { Point } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';
import { CollisionZoneKind, type CollisionCircle } from '../collision/collision-zones';
import type { Collider, Pickup, Solid } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import { collide, type CollidingCircle } from '../collision/collide';
import { PassThrough } from './pass-through';

export type BallConfig = {
    position: Point,
    radius: number,
    gravity: number,
    sidewaysSpeed: number,
};

const BOUNCE = .25;
const EDGE_KICK = .5;
const KICK_FADE = .9;
export const HARD_BOUNCE_SPEED = 2;

export class Ball implements BoardElement, CollidingCircle {
    position: Point;
    initialPosition: Point;
    previousPosition: Point;
    radius: number;
    gravity: number;
    sidewaysSpeed: number;
    speedX = 0;
    // Separate from speedX, which the controls overwrite, so a kick outlasts a key release.
    kickX = 0;
    speedY = 0;
    passThrough = new PassThrough();
    hitsTrap: () => void = () => {};
    bouncedHard: () => void = () => {};

    constructor({ position, radius, gravity, sidewaysSpeed }: BallConfig) {
        this.position = { ...position };
        this.initialPosition = { ...position };
        this.previousPosition = { ...position };
        this.radius = radius;
        this.gravity = gravity;
        this.sidewaysSpeed = sidewaysSpeed;
    }

    toInitialPosition(): void {
        this.position = { ...this.initialPosition };
        this.previousPosition = { ...this.initialPosition };
        this.speedX = 0;
        this.kickX = 0;
        this.speedY = 0;
    }

    goLeft(): void {
        this.speedX = -this.sidewaysSpeed;
    }

    goRight(): void {
        this.speedX = this.sidewaysSpeed;
    }

    stopHorizontal(): void {
        this.speedX = 0;
    }

    move(colliders: Collider[]): void {
        this.previousPosition = this.position;
        this.speedY += this.gravity;
        this.position = {
            x: this.position.x + this.speedX + this.kickX,
            y: this.position.y + this.speedY,
        };
        this.kickX *= KICK_FADE;
        collide(this, colliders);
    }

    getCollisionZone(): CollisionCircle {
        return {
            kind: CollisionZoneKind.Circle,
            path: { from: this.previousPosition, to: this.position },
            radius: this.radius,
            velocity: { x: this.speedX + this.kickX, y: this.speedY },
        };
    }

    onWall(contact: Contact): void {
        this.position = contact.position;
        this.kickX = 0;
    }

    onSolid(solid: Solid, contact: Contact): void {
        this.position = contact.position;
        if (contact.side === 'top' || contact.corner) {
            const impactSpeed: number = this.speedY - solid.speed;
            this.speedY = solid.speed - Math.abs(this.speedY * BOUNCE);
            if (impactSpeed >= HARD_BOUNCE_SPEED) {
                this.bouncedHard();
            }
        }
        if (contact.corner) {
            this.kickX = (contact.side === 'left' ? -1 : 1) * EDGE_KICK;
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
