import type {BoardVisitor} from '../../renderer/board-visitor';
import type {CollisionVisitor} from '../../collision/collision-visitor';
import type {Contact} from '../../collision/contact';
import {PlatformKind} from '../platform-kind';
import {AbstractPlatform} from '../abstract-platform';

export class IcePlatform extends AbstractPlatform {
  readonly kind = PlatformKind.Ice;

  collide(visitor: CollisionVisitor, contact: Contact): void {
    visitor.onSolid(this, contact);
  }

  accept(visitor: BoardVisitor): void {
    visitor.visitIcePlatform(this);
  }
}
