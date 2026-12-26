import type {BallColors, Theme} from '../theme/theme';
import type {BallShape} from '../renderer/board-visitor';
import {aVector, offset} from 'korimsoft-korimath';
import type {Point, Vector} from 'korimsoft-korimath';
import {gridSprite} from '../pixel-art/sprite-canvas';
import {drawImageAt} from '../pixel-art/art-pixels';
import {BALL_RADIUS} from './ball';
import {flameTracePuffCentres} from './flame-trace';
import {flameTraceFrames} from './flame-trace-pixels';
import {ghostTrace} from './ghost-trace';
import {rollFrameAt} from './roll';
import {
  bandColors,
  rollingBallFrames,
  type BandedBallColors,
} from './rolling-ball-pixels';

export const BALL_DIAMETER = 2 * BALL_RADIUS;
export const BALL_BLINK_TICKS = 4;
export const FIRE_FLICKER_TICKS = 3;

export class BallSprite {
  readonly rolling: HTMLCanvasElement[];
  // Per flicker frame, the burning ball's roll frames.
  readonly burning: HTMLCanvasElement[][];
  // Per flicker frame, the trace's puffs from the one next to the ball to the far end.
  readonly trace: HTMLCanvasElement[][];

  constructor(
    rolling: HTMLCanvasElement[],
    burning: HTMLCanvasElement[][],
    trace: HTMLCanvasElement[][],
  ) {
    this.rolling = rolling;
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
    if (!ball.fire.active) {
      if (ball.fast) {
        this.drawGhosts(ctx, ball, lastMove);
      }
      this.drawRolled(ctx, this.rolling, ball.position, ball.radius);
      return;
    }
    const flicker: number = Math.floor(ball.fire.age / FIRE_FLICKER_TICKS);
    this.drawTrace(
      ctx,
      ball,
      lastMove,
      this.trace[flicker % this.trace.length],
    );
    this.drawRolled(
      ctx,
      this.burning[flicker % this.burning.length],
      ball.position,
      ball.radius,
    );
  }

  private drawRolled(
    ctx: CanvasRenderingContext2D,
    rollFrames: HTMLCanvasElement[],
    centre: Point,
    radius: number,
  ): void {
    drawImageAt(
      ctx,
      rollFrames[rollFrameAt(centre.x, radius, rollFrames.length)],
      offset(centre, aVector(-radius, -radius)),
    );
  }

  private drawGhosts(
    ctx: CanvasRenderingContext2D,
    ball: BallShape,
    lastMove: Vector,
  ): void {
    ghostTrace(ball.position, lastMove).forEach(({centre, alpha}) => {
      ctx.globalAlpha = alpha;
      this.drawRolled(ctx, this.rolling, centre, ball.radius);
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

function rollCanvases(colors: BandedBallColors): HTMLCanvasElement[] {
  return rollingBallFrames(BALL_DIAMETER, colors).map(gridSprite);
}

export function createBallSprite(theme: Theme): BallSprite {
  const burningBands: BallColors[] = flames(bandColors(theme.fireball));
  const burning: HTMLCanvasElement[][] = flames(theme.fireball).map(
    (ball, flicker) => rollCanvases({ball, band: burningBands[flicker]}),
  );
  const trace: HTMLCanvasElement[][] = flameTraceFrames(theme.flame).map(
    frame => frame.map(gridSprite),
  );
  return new BallSprite(
    rollCanvases({ball: theme.ball, band: bandColors(theme.ball)}),
    burning,
    trace,
  );
}
