import type { Theme } from '../theme/theme';
import type { BallShape } from '../renderer/board-visitor';
import { gridSprite } from '../pixel-art/sprite-canvas';
import { BoardSprite } from '../pixel-art/board-sprite';
import { BALL_RADIUS } from './ball';
import { ballPixels } from './ball-pixels';

export const BALL_DIAMETER = 2 * BALL_RADIUS;
export const BALL_BLINK_TICKS = 4;

export class BallSprite extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, ball: BallShape): void {
        if (ball.passThrough.active && Math.floor(ball.passThrough.age / BALL_BLINK_TICKS) % 2 === 1) {
            return;
        }
        this.drawAt(ctx, { x: ball.position.x - ball.radius, y: ball.position.y - ball.radius });
    }
}

export function createBallSprite(theme: Theme): BallSprite {
    return new BallSprite(gridSprite(ballPixels(BALL_DIAMETER, theme)));
}
