import type { Corner, Platform } from '../platform/platform';
import type { Renderer } from '../renderer/renderer';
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
        this.radius = radius;
        this.boardDimensions = boardDimensions;
    }

    toInitialPosition(): void {
        this.x = this.initialX;
        this.y = this.initialY;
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
        this.x = this.x + this.speedX + this.kickX;
        this.kickX *= KICK_FADE;

        this.speedY += GRAVITY;
        this.y = this.y + this.speedY;
        this.hitTop();
        this.hitSide();
        this.hitBottom();
        for (const platform of platforms.filter(p => Math.abs(p.y - this.y) <= 50)) {
            this.hitPlatform(platform);
        }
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
            this.y = platform.y - this.radius;
            this.speedY = platform.speed - Math.abs(this.speedY * BOUNCE);
        } else if (corner) {
            this.bounceOffCorner(corner, platform);
        } else if (platform.ballHitsLeft(this)) {
            this.x = platform.x - this.radius;
        } else if (platform.ballHitsRight(this)) {
            this.x = platform.x + platform.width + this.radius;
        }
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
