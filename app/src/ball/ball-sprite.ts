import type { Theme } from '../theme/theme';
import type { BallShape } from '../renderer/board-visitor';
import { paintRects } from '../canvas/canvas';
import { gridRects } from '../pixel-art/pixel-art';
import { BoardSprite, sprite } from '../pixel-art/sprite-canvas';
import { ballPixels } from './ball-pixels';

export const BALL_DIAMETER = 10;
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
    return new BallSprite(sprite(BALL_DIAMETER, BALL_DIAMETER, ctx => paintRects(ctx, gridRects(ballPixels(BALL_DIAMETER, theme)))));
}
