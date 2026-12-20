import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {Size} from '../geometry/geometry';
import type {BoardElement, BoardVisitor} from '../renderer/board-visitor';
import {steppedFade} from '../pixel-art/stepped-fade';

export const WARP_GLOW_TICKS = 16;

export type GlowingArea = {
  position: Point;
  size: Size;
  speed: number;
};

export class WarpGlow implements BoardElement {
  readonly size: Size;
  position: Point;
  previousPosition: Point;
  age = 0;
  private readonly speed: number;

  constructor(area: GlowingArea) {
    this.size = area.size;
    this.position = area.position;
    this.previousPosition = area.position;
    this.speed = area.speed;
  }

  get alpha(): number {
    return steppedFade(this.age, WARP_GLOW_TICKS);
  }

  get done(): boolean {
    return this.age >= WARP_GLOW_TICKS;
  }

  move(): void {
    this.age++;
    this.previousPosition = this.position;
    this.position = aPoint(this.position.x, this.position.y + this.speed);
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitWarpGlow(this);
  }
}
