import type { Point, Size } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';
import type { CollisionCircle } from '../collision/collision-boxes';
import type { Collider, CollisionVisitor, Solid } from '../collision/collision-visitor';
import type { Contact } from '../collision/contact';
import { collide } from '../collision/collide';
import { BoardEdges } from '../board/board-edges';
import { SpikeTrap } from '../spikes/spike-trap';

export type BallConfig = {
    position: Point,
    radius: number,
    boardDimensions: Size,
};

const BALL_HORIZONTAL_SPEED = 5;
const GRAVITY = .1;
const BOUNCE = .25;
const EDGE_KICK = .5;
const KICK_FADE = .9;

export class Ball implements BoardElement, CollisionVisitor {
    position: Point;
    initialPosition: Point;
    previousPosition: Point;
    radius: number;
    speedX = 0;
    // Separate from speedX, which the controls overwrite, so a kick outlasts a key release.
    kickX = 0;
    speedY = 0;
    hitsTrap: () => void = () => {};
    private readonly edges: BoardEdges;
    private readonly spikes: SpikeTrap;

    constructor({ position, radius, boardDimensions }: BallConfig) {
        this.position = { ...position };
        this.initialPosition = { ...position };
        this.previousPosition = { ...position };
        this.radius = radius;
        this.edges = new BoardEdges(boardDimensions);
        this.spikes = new SpikeTrap(boardDimensions);
    }

    toInitialPosition(): void {
        this.position = { ...this.initialPosition };
        this.previousPosition = { ...this.initialPosition };
        this.speedX = 0;
        this.kickX = 0;
        this.speedY = 0;
    }

    goLeft(): void {
        this.speedX = -BALL_HORIZONTAL_SPEED;
    }

    goRight(): void {
        this.speedX = BALL_HORIZONTAL_SPEED;
    }

    stopHorizontal(): void {
        this.speedX = 0;
    }

    move(colliders: Collider[]): void {
        this.previousPosition = this.position;
        this.speedY += GRAVITY;
        this.position = {
            x: this.position.x + this.speedX + this.kickX,
            y: this.position.y + this.speedY,
        };
        this.kickX *= KICK_FADE;
        collide(this, [this.edges, ...colliders, this.spikes]);
    }

    collisionCircle(): CollisionCircle {
        return {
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
            this.speedY = solid.speed - Math.abs(this.speedY * BOUNCE);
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

    accept(visitor: BoardVisitor): void {
        visitor.visitBall(this);
    }
}
