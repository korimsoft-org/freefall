import type { Corner, Platform } from '../platform/platform';
import type { Renderer } from '../renderer/renderer';
import { firstContact } from '../platform-contact/platform-contact';
import { SPIKE_HEIGHT } from '../spikes/spikes';

export type Size = {
    width: number,
    height: number,
};

const BALL_HORIZONTAL_SPEED = 5;
const GRAVITY = .1;
const BOUNCE = .25;
const EDGE_KICK = .5;
const KICK_FADE = .9;

export class Ball {
    x: number;
    initialX: number;
    y: number;
    initialY: number;
    previousX: number;
    previousY: number;
    radius: number;
    speedX = 0;
    // Separate from speedX, which the controls overwrite, so a kick outlasts a key release.
    kickX = 0;
    speedY = 0;
    boardDimensions: Size;
    hitsTrap: () => void = () => {};

    constructor(x: number, y: number, radius: number, boardDimensions: Size) {
        this.x = x;
        this.initialX = x;
        this.y = y;
        this.initialY = y;
        this.previousX = x;
        this.previousY = y;
        this.radius = radius;
        this.boardDimensions = boardDimensions;
    }

    toInitialPosition(): void {
        this.x = this.initialX;
        this.y = this.initialY;
        this.previousX = this.initialX;
        this.previousY = this.initialY;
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
        this.previousX = this.x;
        this.previousY = this.y;
        this.x = this.x + this.speedX + this.kickX;
        this.kickX *= KICK_FADE;

        this.speedY += GRAVITY;
        this.y = this.y + this.speedY;
        this.hitSide();
        // Before the traps: a trap puts the ball back at its start, and the path of this move is then lost.
        for (const platform of platforms) {
            this.hitPlatform(platform);
        }
        this.hitTop();
        this.hitBottom();
    }

    hitTop(): void {
        if (this.y - this.radius < SPIKE_HEIGHT) {
            this.hitsTrap();
        }
    }

    hitBottom(): void {
        const bottom = this.boardDimensions.height - SPIKE_HEIGHT - this.radius;
        if (this.y > bottom) {
            this.y = bottom;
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
            this.x = platform.x - this.radius;
        } else if (platform.ballHitsRight(this)) {
            this.x = platform.x + platform.width + this.radius;
        } else {
            this.hitAlongPath(platform);
        }
    }

    // A fast ball can pass the platform top within one move, so the checks above, of where it ended up, miss it.
    private hitAlongPath(platform: Platform): void {
        const from = { x: this.previousX, y: this.previousY };
        const contact = firstContact(from, { x: this.x, y: this.y }, this.radius, platform);
        if (!contact) {
            return;
        }
        this.x = contact.x;
        this.y = contact.y;
        if (contact.corner) {
            this.bounceOffCorner(contact.corner, platform);
        } else {
            this.landOn(platform);
        }
    }

    private landOn(platform: Platform): void {
        this.y = platform.y - this.radius;
        this.speedY = platform.speed - Math.abs(this.speedY * BOUNCE);
    }

    private bounceOffCorner(corner: Corner, platform: Platform): void {
        const dx = this.x - corner.x;
        const dy = this.y - platform.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0) {
            this.x = corner.x + dx / distance * this.radius;
            this.y = platform.y + dy / distance * this.radius;
        } else {
            this.y = platform.y - this.radius;
        }
        this.speedY = platform.speed - Math.abs(this.speedY * BOUNCE);
        this.kickX = corner.outward * EDGE_KICK;
    }

    hitSide(): void {
        const leftSide = this.radius;
        const rightSide = this.boardDimensions.width - this.radius;

        if (this.x < leftSide) {
            this.x = leftSide;
            this.kickX = 0;
        } else if (this.x > rightSide) {
            this.x = rightSide;
            this.kickX = 0;
        }
    }

    render(renderer: Renderer): void {
        renderer.drawBall(this);
    }
}
