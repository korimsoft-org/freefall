import type { BallColors, Theme } from '../theme/theme';
import type { BallShape } from '../renderer/board-visitor';
import { gridSprite } from '../pixel-art/sprite-canvas';
import { BoardSprite } from '../pixel-art/board-sprite';
import { drawImageAt } from '../pixel-art/art-pixels';
import { BALL_RADIUS } from './ball';
import { ballPixels } from './ball-pixels';

export const BALL_DIAMETER = 2 * BALL_RADIUS;
export const BALL_BLINK_TICKS = 4;
export const FIRE_FLICKER_TICKS = 3;

export class BallSprite extends BoardSprite {
    readonly burning: HTMLCanvasElement[];

    constructor(canvas: HTMLCanvasElement, burning: HTMLCanvasElement[]) {
        super(canvas);
        this.burning = burning;
    }

    draw(ctx: CanvasRenderingContext2D, ball: BallShape): void {
        if (ball.passThrough.active && Math.floor(ball.passThrough.age / BALL_BLINK_TICKS) % 2 === 1) {
            return;
        }
        const image: HTMLCanvasElement = ball.fire.active
            ? this.burning[Math.floor(ball.fire.age / FIRE_FLICKER_TICKS) % this.burning.length]
            : this.canvas;
        drawImageAt(ctx, image, { x: ball.position.x - ball.radius, y: ball.position.y - ball.radius });
    }
}

// The second flame swaps the rim's lit and dark colours, so the burning ball's edge flickers.
function flames(fireball: BallColors): BallColors[] {
    return [fireball, { ...fireball, rimLit: fireball.rimDark, rimDark: fireball.rimLit }];
}

export function createBallSprite(theme: Theme): BallSprite {
    const burning: HTMLCanvasElement[] = flames(theme.fireball).map(colors => gridSprite(ballPixels(BALL_DIAMETER, colors)));
    return new BallSprite(gridSprite(ballPixels(BALL_DIAMETER, theme.ball)), burning);
}
