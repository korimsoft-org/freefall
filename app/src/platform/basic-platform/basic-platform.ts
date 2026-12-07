import type { BoardVisitor } from '../../renderer/board-visitor';
import type { CollisionVisitor } from '../../collision/collision-visitor';
import type { Contact } from '../../collision/contact';
import { PlatformKind } from '../platform-kind';
import { RisingPlatform } from '../rising-platform';

export class BasicPlatform extends RisingPlatform {
    readonly kind = PlatformKind.Basic;

    collide(visitor: CollisionVisitor, contact: Contact): void {
        visitor.onSolid(this, contact);
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitPlatform(this);
    }
}
