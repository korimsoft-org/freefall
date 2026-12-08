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
  private impactDamage = 0;
  private contacts = 0;
  private shattered = false;
  broken: (platform: Platform, cause: BreakCause) => void = () => {};

  constructor(position: Point, speed: number, material: GlassMaterial) {
    super(position, speed, material);
    this.breakSpeed = material.breakSpeed;
    this.breakSlowdown = material.breakSlowdown;
    this.crackingDurationTicks = material.crackingDurationTicks;
  }

  get hitPoints(): number {
    return 1 - this.damage;
  }

  get crackStage(): number {
    if (this.damage === 0) {
      return 0;
    }
    const stages: number = GLASS_CRACKS.length;
    return 1 + Math.min(stages - 1, Math.floor(this.damage * stages));
  }

  // Contacts are counted rather than summed as shares, so crackingDurationTicks of them make exactly 1.
  private get damage(): number {
    return this.impactDamage + this.contacts / this.crackingDurationTicks;
  }

  land(impactSpeed: number): boolean {
    const impactDamage: number = Math.max(impactSpeed, 0) / this.breakSpeed;
    if (impactDamage >= this.hitPoints) {
      this.breakApart(BreakCause.Impact);
      return true;
    }
    this.impactDamage += impactDamage;
    this.contacts++;
    if (this.hitPoints <= 0) {
      this.breakApart(BreakCause.Cracked);
    }
    return false;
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
    this.leaveOverTop();
  }

  collide(visitor: CollisionVisitor, contact: Contact): void {
    visitor.onBreakable(this, contact);
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitGlassPlatform(this);
  }
}
