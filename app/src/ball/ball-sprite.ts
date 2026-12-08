import type {BallColors, Theme} from '../theme/theme';
import type {BallShape} from '../renderer/board-visitor';
import type {Point, Vector} from '../geometry/geometry';
import {aVector, offset} from '../geometry/vector';
import {gridSprite} from '../pixel-art/sprite-canvas';
import {BoardSprite} from '../pixel-art/board-sprite';
import {drawImageAt} from '../pixel-art/art-pixels';
import {BALL_RADIUS} from './ball';
import {ballPixels} from './ball-pixels';
import {flameTracePuffCentres} from './flame-trace';
import {flameTraceFrames} from './flame-trace-pixels';
import {ghostTrace} from './ghost-trace';

export const BALL_DIAMETER = 2 * BALL_RADIUS;
export const BALL_BLINK_TICKS = 4;
export const FIRE_FLICKER_TICKS = 3;

export class BallSprite extends BoardSprite {
  readonly burning: HTMLCanvasElement[];
  // Per flicker frame, the trace's puffs from the one next to the ball to the far end.
  readonly trace: HTMLCanvasElement[][];

  constructor(
    canvas: HTMLCanvasElement,
    burning: HTMLCanvasElement[],
    trace: HTMLCanvasElement[][],
  ) {
    super(canvas);
    this.burning = burning;
    this.trace = trace;
  }

  draw(ctx: CanvasRenderingContext2D, ball: BallShape, lastMove: Vector): void {
    if (
      ball.passThrough.active &&
      Math.floor(ball.passThrough.age / BALL_BLINK_TICKS) % 2 === 1
    ) {
      return;
    }
    const topLeft: Point = offset(
      ball.position,
      aVector(-ball.radius, -ball.radius),
    );
    if (!ball.fire.active) {
      if (ball.fast) {
        this.drawGhosts(ctx, ball, lastMove);
      }
      drawImageAt(ctx, this.canvas, topLeft);
      return;
    }
    const flicker: number = Math.floor(ball.fire.age / FIRE_FLICKER_TICKS);
    this.drawTrace(
      ctx,
      ball,
      lastMove,
      this.trace[flicker % this.trace.length],
    );
    drawImageAt(ctx, this.burning[flicker % this.burning.length], topLeft);
  }

  // The faintest ghost first, so the nearer ones cover it.
  private drawGhosts(
    ctx: CanvasRenderingContext2D,
    ball: BallShape,
    lastMove: Vector,
  ): void {
    ghostTrace(ball.position, lastMove)
      .reverse()
      .forEach(({centre, alpha}) => {
        ctx.globalAlpha = alpha;
        drawImageAt(
          ctx,
          this.canvas,
          offset(centre, aVector(-ball.radius, -ball.radius)),
        );
      });
    ctx.globalAlpha = 1;
  }

  // The far puffs first, so the nearer ones and the ball cover them.
  private drawTrace(
    ctx: CanvasRenderingContext2D,
    ball: BallShape,
    lastMove: Vector,
    puffs: HTMLCanvasElement[],
  ): void {
    flameTracePuffCentres(ball.position, ball.radius, lastMove)
      .map((centre, i) => ({centre, puff: puffs[i]}))
      .reverse()
      .forEach(({centre, puff}) =>
        drawImageAt(
          ctx,
          puff,
          offset(centre, aVector(-puff.width / 2, -puff.height / 2)),
        ),
      );
  }
}

// The second flame swaps the rim's lit and dark colours, so the burning ball's edge flickers.
function flames(fireball: BallColors): BallColors[] {
  return [
    fireball,
    {...fireball, rimLit: fireball.rimDark, rimDark: fireball.rimLit},
  ];
}

function ballCanvas(colors: BallColors): HTMLCanvasElement {
  return gridSprite(ballPixels(BALL_DIAMETER, colors));
}

export function createBallSprite(theme: Theme): BallSprite {
  const burning: HTMLCanvasElement[] = flames(theme.fireball).map(ballCanvas);
  const trace: HTMLCanvasElement[][] = flameTraceFrames(theme.flame).map(
    frame => frame.map(gridSprite),
  );
  return new BallSprite(ballCanvas(theme.ball), burning, trace);
}
