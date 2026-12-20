import {aPoint, aVector} from 'korimsoft-korimath';
import type {Point, Vector} from 'korimsoft-korimath';
import type {BoardElement, BoardVisitor} from '../renderer/board-visitor';
import {
  CollisionZoneKind,
  type CollisionCircle,
} from '../collision/collision-zones';
import type {
  Breakable,
  Ceiling,
  Collider,
  Pickup,
  Solid,
} from '../collision/collision-visitor';
import type {Contact, Side} from '../collision/contact';
import {collide, type CollidingCircle} from '../collision/collide';
import {PassThrough} from './pass-through';
import {Fire} from './fire';
import {shatters} from './shattering-fall';
import {
  AIR_GRIP,
  nextSidewaysSpeed,
  Steering,
  type Grip,
  type SidewaysMotion,
} from './sideways';
import {aPath} from '../geometry/path';

export type BallConfig = {
  position: Point;
  radius: number;
  gravity: number;
  sideways: SidewaysMotion;
  explodeSlowdown: number;
  platformSpeed: number;
  shatterSpeed: number;
};

const KICK_FADE = 0.9;
// Resting on a rising platform, the ball rebounds slightly and touches it again only every move or two.
const GROUND_MOVES = 3;
export const HARD_BOUNCE_SPEED = 2;
// Without it, a ball on a rising platform hops on it forever instead of resting there.
export const SETTLE_SPEED = 1;
export const BALL_RADIUS = 10;

export class Ball implements BoardElement, CollidingCircle {
  position: Point;
  initialPosition: Point;
  previousPosition: Point;
  radius: number;
  gravity: number;
  sideways: SidewaysMotion;
  explodeSlowdown: number;
  platformSpeed: number;
  shatterSpeed: number;
  steering: Steering = Steering.None;
  velocity: Vector = aVector(0, 0);
  // Separate from velocity.x, so a kick fades at its own pace, whatever the controls do.
  kickX = 0;
  ground: Grip = AIR_GRIP;
  groundedMoves = 0;
  passThrough = new PassThrough();
  fire = new Fire();
  hitsTrap: () => void = () => {};

  constructor({
    position,
    radius,
    gravity,
    sideways,
    explodeSlowdown,
    platformSpeed,
    shatterSpeed,
  }: BallConfig) {
    this.position = aPoint(position.x, position.y);
    this.initialPosition = aPoint(position.x, position.y);
    this.previousPosition = aPoint(position.x, position.y);
    this.radius = radius;
    this.gravity = gravity;
    this.sideways = sideways;
    this.explodeSlowdown = explodeSlowdown;
    this.platformSpeed = platformSpeed;
    this.shatterSpeed = shatterSpeed;
  }

  get fast(): boolean {
    return shatters(this.velocity.y, this.platformSpeed, this.shatterSpeed);
  }

  toInitialPosition(): void {
    this.position = aPoint(this.initialPosition.x, this.initialPosition.y);
    this.previousPosition = aPoint(
      this.initialPosition.x,
      this.initialPosition.y,
    );
    this.steering = Steering.None;
    this.velocity = aVector(0, 0);
    this.kickX = 0;
    this.groundedMoves = 0;
  }

  goLeft(): void {
    this.steering = Steering.Left;
  }

  goRight(): void {
    this.steering = Steering.Right;
  }

  stopHorizontal(): void {
    this.steering = Steering.None;
  }

  move(colliders: Collider[]): void {
    this.previousPosition = this.position;
    this.velocity.y += this.gravity;
    const grip: Grip = this.groundedMoves > 0 ? this.ground : AIR_GRIP;
    this.velocity.x = nextSidewaysSpeed(
      this.velocity.x,
      this.steering,
      grip,
      this.sideways,
    );
    this.groundedMoves = Math.max(this.groundedMoves - 1, 0);
    this.position = aPoint(
      this.position.x + this.velocity.x + this.kickX,
      this.position.y + this.velocity.y,
    );
    this.kickX *= KICK_FADE;
    collide(this, colliders);
  }

  getCollisionZone(): CollisionCircle {
    return {
      kind: CollisionZoneKind.Circle,
      path: aPath(this.previousPosition, this.position),
      radius: this.radius,
      velocity: aVector(this.velocity.x + this.kickX, this.velocity.y),
    };
  }

  onWall(contact: Contact): void {
    this.position = contact.position;
    this.velocity.x = 0;
    this.kickX = 0;
  }

  onSolid(solid: Solid, contact: Contact): void {
    if (this.fire.active) {
      this.burnThrough(solid);
      return;
    }
    this.position = contact.position;
    if (contact.side === 'top' || contact.corner) {
      const impactSpeed: number = this.velocity.y - solid.speed;
      const bounceBack: number = Math.abs(this.velocity.y * solid.bounce);
      this.velocity.y =
        solid.speed - (bounceBack < SETTLE_SPEED ? 0 : bounceBack);
      if (impactSpeed >= HARD_BOUNCE_SPEED) {
        solid.landedHard();
      }
      this.ground = {
        friction: solid.friction,
        topSpeedShare: solid.topSpeedShare,
      };
      this.groundedMoves = GROUND_MOVES;
    } else if (this.movesInto(contact.side)) {
      this.velocity.x = 0;
    }
    if (contact.corner) {
      this.kickX = (contact.side === 'left' ? -1 : 1) * solid.cornerKick;
    }
  }

  // A ball that hits a corner from beside it can already be moving away from the platform, and keeps going.
  private movesInto(side: Side): boolean {
    const towardsPlatform: number =
      side === 'left' ? 1 : side === 'right' ? -1 : 0;
    return this.velocity.x * towardsPlatform > 0;
  }

  // A hard landing goes through the glass, slowed down, so the ball keeps the position it moved to.
  onBreakable(breakable: Breakable, contact: Contact): void {
    if (this.fire.active) {
      this.burnThrough(breakable);
      return;
    }
    const landing: boolean =
      contact.side === 'top' || contact.corner !== undefined;
    const impactSpeed: number = this.velocity.y - breakable.speed;
    // A soft landing wears the glass down like resting on it, so a ball sitting on it breaks it from its cracks.
    const hardImpactSpeed: number =
      impactSpeed >= HARD_BOUNCE_SPEED ? impactSpeed : 0;
    if (landing && breakable.land(hardImpactSpeed)) {
      this.velocity.y *= 1 - breakable.breakSlowdown;
      return;
    }
    this.onSolid(breakable, contact);
  }

  // Only the bottom spikes stop the ball; it is put back at the start when it loses a life anyway.
  onTrap(contact: Contact): void {
    if (contact.side === 'bottom') {
      this.position = contact.position;
    }
    this.hitsTrap();
  }

  // Only a rising ball is stopped, so one that came through the bottom of the wormhole falls in from above.
  onCeiling(ceiling: Ceiling, contact: Contact): void {
    if (this.velocity.y >= 0) {
      return;
    }
    this.position = contact.position;
    this.velocity.y = -this.velocity.y * ceiling.bounce;
  }

  onPickup(pickup: Pickup): void {
    pickup.pickUp();
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitBall(this);
  }

  // Like a hard landing on glass, the ball keeps the position it moved to and goes on through, slowed down.
  private burnThrough(solid: Solid): void {
    solid.explode();
    this.velocity.y *= 1 - this.explodeSlowdown;
  }
}
