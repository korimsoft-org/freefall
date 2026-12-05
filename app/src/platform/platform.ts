import type { BoardElement } from '../renderer/board-visitor';
import type { Collider } from '../collision/collision-visitor';
import type { CollisionRect, HasCollisionZone } from '../collision/collision-zones';
import type { Carrier } from '../item/item';

export const PLATFORM_WIDTH = 100;
export const PLATFORM_HEIGHT = 10;

// HasCollisionZone<CollisionRect> comes first, so getCollisionZone() is typed as the rect it is.
export type Platform = HasCollisionZone<CollisionRect> & BoardElement & Collider & Carrier & {
    height: number,
    speed: number,
    friction: number,
    overTop: (platform: Platform) => void,
    broken: (platform: Platform) => void,
    move(): void,
};
