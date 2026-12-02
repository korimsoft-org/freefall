import type { Ball } from '../ball/ball';
import type { Point } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';

export const PLATFORM_WIDTH = 100;
export const PLATFORM_HEIGHT = 10;
export const PLATFORM_SPEED = -3;

export const LEFT = -1;
export const RIGHT = 1;

export type Corner = {
    x: number,
    side: typeof LEFT | typeof RIGHT,
};

export class Platform implements BoardElement {
    position: Point;
    previousPosition: Point;
    width = PLATFORM_WIDTH;
    height = PLATFORM_HEIGHT;
    speed: number;
    overTop: (platform: Platform) => void = () => {};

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

    ballHitsTop(ball: Ball): boolean {
        const { x, y } = this.position;
        const centre = ball.position;
        const xCriterium = (x < centre.x) && (centre.x < (x + this.width));
        const yCriterium = (y <= (centre.y + ball.radius)) && (centre.y <= y);

        return xCriterium && yCriterium;
    }

    // A ball whose centre is past an edge still hits the top corner while its outline reaches it.
    ballOnCorner(ball: Ball): Corner | undefined {
        const { x, y } = this.position;
        const centre = ball.position;
        const rightEdge = x + this.width;
        let corner: Corner;
        if (centre.x <= x) {
            corner = { x, side: LEFT };
        } else if (centre.x >= rightEdge) {
            corner = { x: rightEdge, side: RIGHT };
        } else {
            return undefined;
        }
        const dx = Math.abs(centre.x - corner.x);
        const touches = dx < ball.radius
            && centre.y <= y
            && centre.y + Math.sqrt(ball.radius ** 2 - dx ** 2) >= y;
        return touches ? corner : undefined;
    }

    ballHitsLeft(ball: Ball): boolean {
        const directionCriterium = ball.speedX + ball.kickX > 0;
        const leftEdge = this.position.x;
        const xCriterium = (ball.position.x - ball.radius) < leftEdge && leftEdge < (ball.position.x + ball.radius);

        return directionCriterium && xCriterium && isYoverlap(this, ball);
    }

    ballHitsRight(ball: Ball): boolean {
        const rightEdge = this.position.x + this.width;
        const directionCriterium = ball.speedX + ball.kickX < 0;
        const xCriterium = (ball.position.x - ball.radius) < rightEdge && rightEdge < (ball.position.x + ball.radius);

        return directionCriterium && xCriterium && isYoverlap(this, ball);
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitPlatform(this);
    }
}

function isYoverlap(platform: Platform, ball: Ball): boolean {
    const top = platform.position.y;
    const bottom = top + platform.height;
    const ballTop = ball.position.y - ball.radius;
    const ballBottom = ball.position.y + ball.radius;
    const topInInterval = ballTop < top && top < ballBottom;
    const bottomInInterval = ballTop < bottom && bottom < ballBottom;
    return topInInterval || bottomInInterval;
}
