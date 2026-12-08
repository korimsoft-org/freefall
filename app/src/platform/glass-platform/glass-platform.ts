import type {Point} from '../../geometry/geometry';
import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import type {Contact} from '../../collision/contact';
import type {Platform} from '../platform';
import {PlatformKind} from '../platform-kind';
import type {BreakablePlatform} from '../breakable-platform';
import {BreakCause} from '../break-cause';
import {AbstractPlatform} from '../abstract-platform';
import {GLASS_CRACKS} from './glass-cracks';
import type {SolidMaterial} from '../solid-material';

export type GlassMaterial = SolidMaterial & {
  breakSpeed: number;
  breakSlowdown: number;
  crackingDurationTicks: number;
};

export class GlassPlatform
  extends AbstractPlatform
  implements BreakablePlatform
{
  readonly kind = PlatformKind.Glass;
  readonly breakSpeed: number;
  readonly breakSlowdown: number;
  private readonly crackingDurationTicks: number;
  private crackedTicks?: number;
  private shattered = false;
  broken: (platform: Platform, cause: BreakCause) => void = () => {};

  constructor(position: Point, speed: number, material: GlassMaterial) {
    super(position, speed, material);
    this.breakSpeed = material.breakSpeed;
    this.breakSlowdown = material.breakSlowdown;
    this.crackingDurationTicks = material.crackingDurationTicks;
  }

  get crackStage(): number {
    if (this.crackedTicks === undefined) {
      return 0;
    }
    const stages: number = GLASS_CRACKS.length;
    return (
      1 +
      Math.min(
        stages - 1,
        Math.floor((this.crackedTicks * stages) / this.crackingDurationTicks),
      )
    );
  }

  crack(): void {
    this.crackedTicks ??= 0;
  }

  shatter(): void {
    this.breakApart(BreakCause.Impact);
  }

  private breakApart(cause: BreakCause): void {
    if (this.shattered) {
      return;
    }
    this.shattered = true;
    this.broken(this, cause);
  }

  move(): void {
    this.rise();
    if (this.crackedTicks !== undefined) {
      this.crackedTicks++;
      if (this.crackedTicks >= this.crackingDurationTicks) {
        this.breakApart(BreakCause.Cracked);
        return;
      }
    }
    this.leaveOverTop();
  }

  collide(visitor: CollisionVisitor, contact: Contact): void {
    visitor.onBreakable(this, contact);
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitGlassPlatform(this);
  }
}
