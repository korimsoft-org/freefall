import {aPoint} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {Theme} from '../theme/theme';
import type {WormholeGatesShape} from '../renderer/board-visitor';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {gridSprite} from '../pixel-art/sprite-canvas';
import {drawImageAt} from '../pixel-art/art-pixels';
import {GATE_LINE_FRAMES, GATE_PARTICLES} from './wormhole-gate-shapes';

export const PULSE_TICKS = 6;

export class WormholeGatesSprite {
  readonly lineFrames: HTMLCanvasElement[];
  readonly particles: HTMLCanvasElement[];
  private readonly boardHeight: number;

  constructor(
    lineFrames: HTMLCanvasElement[],
    particles: HTMLCanvasElement[],
    boardHeight: number,
  ) {
    this.lineFrames = lineFrames;
    this.particles = particles;
    this.boardHeight = boardHeight;
  }

  draw(ctx: CanvasRenderingContext2D, gates: WormholeGatesShape): void {
    const line: HTMLCanvasElement =
      this.lineFrames[
        Math.floor(gates.age / PULSE_TICKS) % this.lineFrames.length
      ];
    drawImageAt(ctx, line, aPoint(0, 0));
    drawImageAt(ctx, line, aPoint(0, this.boardHeight - line.height));
    for (const {position, variant, alpha} of gates.particles) {
      ctx.globalAlpha = alpha;
      drawImageAt(ctx, this.particles[variant], position);
    }
    ctx.globalAlpha = 1;
  }
}

export function createWormholeGatesSprite(
  theme: Theme,
  board: Size,
): WormholeGatesSprite {
  const {faint, glow, core, flare} = theme.wormholeGate;
  const colors: Record<string, string | null> = {
    '.': null,
    F: faint,
    G: glow,
    C: core,
    W: flare,
  };
  const lineGrids: PixelGrid[] = GATE_LINE_FRAMES.map(frame =>
    frame.map(row => Array<string | null>(board.width).fill(colors[row])),
  );
  const particleGrids: PixelGrid[] = GATE_PARTICLES.map(particle =>
    particle.map(row => row.map(pixel => colors[pixel])),
  );
  return new WormholeGatesSprite(
    lineGrids.map(gridSprite),
    particleGrids.map(gridSprite),
    board.height,
  );
}
