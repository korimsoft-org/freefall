import type {CollisionZone, HasCollisionZone} from './collision-zones';
import type {Contact} from './contact';

export type Solid = {
  speed: number;
  friction: number;
  bounce: number;
  topSpeedShare: number;
  cornerKick: number;
  landedHard(): void;
  explode(): void;
};

export type Breakable = Solid & {
  breakSlowdown: number;
  land(impactSpeed: number): boolean;
};

export type Pickup = {pickUp(): void};

export type Ceiling = {bounce: number};

export type CollisionVisitor = {
  onWall(contact: Contact): void;
  onSolid(solid: Solid, contact: Contact): void;
  onBreakable(breakable: Breakable, contact: Contact): void;
  onTrap(contact: Contact): void;
  onCeiling(ceiling: Ceiling, contact: Contact): void;
  onPickup(pickup: Pickup, contact: Contact): void;
};

export type Collider = HasCollisionZone<CollisionZone> & {
  collide(visitor: CollisionVisitor, contact: Contact): void;
};
