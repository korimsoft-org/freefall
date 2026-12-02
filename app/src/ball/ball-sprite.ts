import type { Theme } from '../theme/theme';
import type { BallShape } from '../renderer/board-visitor';
import { artPixels, sprite } from '../pixel-art/sprite-canvas';
import { ballPixels } from './ball-pixels';

export const BALL_DIAMETER = 10;

export class BallSprite {
    readonly canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
    }

    draw(ctx: CanvasRenderingContext2D, ball: BallShape): void {
        ctx.drawImage(this.canvas, artPixels(ball.position.x - ball.radius), artPixels(ball.position.y - ball.radius));
    }
}

export function createBallSprite(theme: Theme): BallSprite {
    return new BallSprite(sprite(BALL_DIAMETER, BALL_DIAMETER, ctx => {
        ballPixels(BALL_DIAMETER, theme).forEach((row, y) => row.forEach((color, x) => {
            if (color !== null) {
                ctx.fillStyle = color;
                ctx.fillRect(x, y, 1, 1);
            }
        }));
    }));
}
