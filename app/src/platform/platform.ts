import type {BoardElement} from '../renderer/board-visitor';
import type {Collider, Solid} from '../collision/collision-visitor';
import type {
  CollisionRect,
  HasCollisionZone,
} from '../collision/collision-zones';
import type {Carrier} from '../item/item';
import type {PlatformKind} from './platform-kind';

export const PLATFORM_WIDTH = 100;
export const PLATFORM_HEIGHT = 10;

// HasCollisionZone<CollisionRect> comes first, so getCollisionZone() is typed as the rect it is.
export type Platform = HasCollisionZone<CollisionRect> &
  BoardElement &
  Collider &
  Carrier &
  Solid & {
    readonly kind: PlatformKind;
    height: number;
    overTop: (platform: Platform) => void;
    landed: (platform: Platform) => void;
    exploded: (platform: Platform) => void;
    move(): void;
  };
