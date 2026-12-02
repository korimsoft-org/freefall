import type { CollisionCircle, CollisionRect } from './collision-zones';
import type { Contact } from './contact';
import { rectOverlap } from './rect-overlap';
import { rectPath } from './rect-path';

export function rectContact(circle: CollisionCircle, rect: CollisionRect): Contact | undefined {
    return rectOverlap(circle, rect) ?? rectPath(circle, rect);
}
