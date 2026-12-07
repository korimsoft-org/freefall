import type { BoardVisitor } from '../../renderer/board-visitor';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';
import { PlatformKind } from '../platform-kind';
import { AbstractPlatform } from '../abstract-platform';

export class StickyPlatform extends AbstractPlatform {
    readonly kind = PlatformKind.Sticky;

    collide(visitor: CollisionVisitor, contact: Contact): void {
        visitor.onSolid(this, contact);
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitStickyPlatform(this);
    }
}
