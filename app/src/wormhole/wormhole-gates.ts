import {aPoint, type Point} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {BoardElement, BoardVisitor} from '../renderer/board-visitor';
import {steppedFade} from '../pixel-art/stepped-fade';
import {GATE_LINE_THICKNESS, GATE_PARTICLES} from './wormhole-gate-shapes';
import type {Random} from '../chance/random';

export const INTAKE_HEIGHT = 60;
export const SPAWN_CHANCE = 0.4;
export const OUTFLOW_TICKS = 40;
const INTAKE_START_SPEED = 0.3;
const PULL = 0.08;
const OUTFLOW_DRAG = 0.95;
const LOWEST_ENTRY_SHARE = 0.5;

export type WormholeParticle = {
  position: Point;
  previousPosition: Point;
  variant: number;
  alpha: number;
  leaving: boolean;
  speed: number;
  age: number;
};

export class WormholeGates implements BoardElement {
  age = 0;
  particles: WormholeParticle[] = [];
  private readonly board: Size;
  private readonly random: Random;

  constructor(board: Size, random: Random) {
    this.board = board;
    this.random = random;
  }

  private get bottomLineY(): number {
    return this.board.height - GATE_LINE_THICKNESS;
  }

  move(): void {
    this.age++;
    for (const particle of this.particles) {
      particle.previousPosition = particle.position;
      particle.position = aPoint(
        particle.position.x,
        particle.position.y + particle.speed,
      );
      particle.age++;
      if (particle.leaving) {
        particle.speed *= OUTFLOW_DRAG;
        particle.alpha = steppedFade(particle.age, OUTFLOW_TICKS);
      } else {
        particle.speed += PULL;
        particle.alpha = this.intakeAlpha(particle.position.y);
      }
    }
    this.particles = this.particles
      .filter(particle => !particle.leaving || particle.age < OUTFLOW_TICKS)
      .map(particle => this.swallowed(particle) ?? particle);
    if (this.random() < SPAWN_CHANCE) {
      this.letIn();
    }
  }

  clear(): void {
    this.age = 0;
    this.particles = [];
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitWormholeGates(this);
  }

  // A particle that reaches the bottom line comes out of the top line, as the ball does.
  private swallowed(particle: WormholeParticle): WormholeParticle | undefined {
    if (particle.leaving || particle.position.y < this.bottomLineY) {
      return undefined;
    }
    const outlet: Point = aPoint(particle.position.x, GATE_LINE_THICKNESS);
    return {
      ...particle,
      position: outlet,
      previousPosition: outlet,
      alpha: 1,
      leaving: true,
      age: 0,
    };
  }

  private letIn(): void {
    const x: number = Math.floor(this.random() * this.board.width);
    const variant: number = Math.floor(this.random() * GATE_PARTICLES.length);
    const heightShare: number =
      LOWEST_ENTRY_SHARE + (1 - LOWEST_ENTRY_SHARE) * this.random();
    const entry: Point = aPoint(
      x,
      this.board.height - INTAKE_HEIGHT * heightShare,
    );
    this.particles.push({
      position: entry,
      previousPosition: entry,
      variant,
      alpha: this.intakeAlpha(entry.y),
      leaving: false,
      speed: INTAKE_START_SPEED,
      age: 0,
    });
  }

  private intakeAlpha(y: number): number {
    return steppedFade(Math.max(0, this.bottomLineY - y), INTAKE_HEIGHT);
  }
}
