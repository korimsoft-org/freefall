import type { Corner, Platform } from '../platform/platform';
import type { Point } from '../geometry/geometry';
import type { Renderer } from '../renderer/renderer';
import { firstContact } from '../platform-contact/platform-contact';
import { SPIKE_HEIGHT } from '../spikes/spikes';

export type Size = {
    width: number,
    height: number,
};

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

export class Ball {
    position: Point;
    initialPosition: Point;
    previousPosition: Point;
    radius: number;
    speedX = 0;
    // Separate from speedX, which the controls overwrite, so a kick outlasts a key release.
    kickX = 0;
    speedY = 0;
    boardDimensions: Size;
    hitsTrap: () => void = () => {};

    constructor({ position, radius, boardDimensions }: BallConfig) {
        this.position = { ...position };
        this.initialPosition = { ...position };
        this.previousPosition = { ...position };
        this.radius = radius;
        this.boardDimensions = boardDimensions;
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

    move(platforms: Platform[]): void {
        this.previousPosition = this.position;
        this.speedY += GRAVITY;
        this.position = {
            x: this.position.x + this.speedX + this.kickX,
            y: this.position.y + this.speedY,
        };
        this.kickX *= KICK_FADE;
        this.hitSide();
        // Before the traps: a trap puts the ball back at its start, and the path of this move is then lost.
        for (const platform of platforms) {
            this.hitPlatform(platform);
        }
        this.hitTop();
        this.hitBottom();
    }

    hitTop(): void {
        if (this.position.y - this.radius < SPIKE_HEIGHT) {
            this.hitsTrap();
        }
    }

    hitBottom(): void {
        const bottom = this.boardDimensions.height - SPIKE_HEIGHT - this.radius;
        if (this.position.y > bottom) {
            this.position.y = bottom;
            this.hitsTrap();
        }
    }

    hitPlatform(platform: Platform): void {
        const corner = platform.ballOnCorner(this);
        if (platform.ballHitsTop(this)) {
            this.landOn(platform);
        } else if (corner) {
            this.bounceOffCorner(corner, platform);
        } else if (platform.ballHitsLeft(this)) {
            this.position.x = platform.topLeft.x - this.radius;
        } else if (platform.ballHitsRight(this)) {
            this.position.x = platform.topLeft.x + platform.width + this.radius;
        } else {
            this.hitAlongPath(platform);
        }
    }

    // A fast ball can pass the platform top within one move, so the checks above, of where it ended up, miss it.
    private hitAlongPath(platform: Platform): void {
        const path = { from: this.previousPosition, to: this.position };
        const contact = firstContact(path, this.radius, platform);
        if (!contact) {
            return;
        }
        this.position = contact.position;
        if (contact.corner) {
            this.bounceOffCorner(contact.corner, platform);
        } else {
            this.landOn(platform);
        }
    }

    private landOn(platform: Platform): void {
        this.position.y = platform.topLeft.y - this.radius;
        this.speedY = platform.speed - Math.abs(this.speedY * BOUNCE);
    }

    private bounceOffCorner(corner: Corner, platform: Platform): void {
        const top = platform.topLeft.y;
        const dx = this.position.x - corner.x;
        const dy = this.position.y - top;
        const distance = Math.hypot(dx, dy);
        if (distance > 0) {
            this.position = {
                x: corner.x + dx / distance * this.radius,
                y: top + dy / distance * this.radius,
            };
        } else {
            this.position.y = top - this.radius;
        }
        this.speedY = platform.speed - Math.abs(this.speedY * BOUNCE);
        this.kickX = corner.side * EDGE_KICK;
    }

    hitSide(): void {
        const leftSide = this.radius;
        const rightSide = this.boardDimensions.width - this.radius;

        if (this.position.x < leftSide) {
            this.position.x = leftSide;
            this.kickX = 0;
        } else if (this.position.x > rightSide) {
            this.position.x = rightSide;
            this.kickX = 0;
        }
    }

    render(renderer: Renderer): void {
        renderer.drawBall(this);
    }
}
