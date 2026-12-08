import type { Point } from '../geometry/geometry';
import type { BoardElement } from '../renderer/board-visitor';
import type { Collider } from '../collision/collision-visitor';

export const ItemKind = {
    Life: 'life',
    Fireball: 'fireball',
} as const;

export type ItemKind = typeof ItemKind[keyof typeof ItemKind];

export type Carrier = {
    position: Point,
    previousPosition: Point,
    width: number,
};

export type ItemTarget = {
    gainLife(): void,
    igniteBall(): void,
};

export type Item = BoardElement & Collider & {
    readonly kind: ItemKind,
    readonly carrier: Carrier,
    readonly position: Point,
    readonly width: number,
    pickedUp: (item: Item) => void,
    applyTo(target: ItemTarget): void,
};
