import {aPoint, type Point} from 'korimsoft-korimath';
import {PowerUpLifespan} from '../power-up/power-up-lifespan';
import {GATE_LINE_THICKNESS} from './wormhole-gate-shapes';

export type WrappingBall = {
  position: Point;
  previousPosition: Point;
  radius: number;
};

export class Wormhole extends PowerUpLifespan {
  private readonly boardHeight: number;

  constructor(boardHeight: number) {
    super();
    this.boardHeight = boardHeight;
  }

  hasFallenThrough(ball: WrappingBall): boolean {
    return ball.position.y - ball.radius > this.boardHeight;
  }

  // Both positions move, so the ball is drawn sliding in from above the top, not jumping there.
  carryToTop(ball: WrappingBall): void {
    const lift: number = this.boardHeight + 2 * ball.radius;
    ball.position = aPoint(ball.position.x, ball.position.y - lift);
    ball.previousPosition = aPoint(
      ball.previousPosition.x,
      ball.previousPosition.y - lift,
    );
  }
}

// The top gate stops the ball, so a platform this high would squeeze a ball resting on it against the gate; the wormhole takes it first.
export function reachesTheTopGate(
  platformTop: number,
  ballRadius: number,
): boolean {
  return platformTop - 2 * ballRadius < GATE_LINE_THICKNESS;
}
