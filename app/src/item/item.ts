import type {Point} from 'korimsoft-korimath';
import type {BoardElement} from '../renderer/board-visitor';
import type {Collider} from '../collision/collision-visitor';

export const ItemKind = {
  Life: 'life',
  Fireball: 'fireball',
  Wormhole: 'wormhole',
} as const;

export type ItemKind = (typeof ItemKind)[keyof typeof ItemKind];

export type Carrier = {
  position: Point;
  previousPosition: Point;
  width: number;
  speed: number;
};

export type ItemTarget = {
  gainLife(): void;
  igniteBall(): void;
  openWormhole(): void;
};

export type Item = BoardElement &
  Collider & {
    readonly kind: ItemKind;
    readonly carrier: Carrier;
    readonly position: Point;
    readonly width: number;
    readonly height: number;
    pickedUp: (item: Item) => void;
    applyTo(target: ItemTarget): void;
  };
