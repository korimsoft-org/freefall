import type { Point } from '../geometry/geometry';
import type { BoardElement } from '../renderer/board-visitor';
import type { Collider } from '../collision/collision-visitor';

export type ItemKind = 'life';

export type Carrier = {
    position: Point,
    previousPosition: Point,
    width: number,
};

export type ItemTarget = {
    gainLife(): void,
};

export type Item = BoardElement & Collider & {
    readonly carrier: Carrier,
    pickedUp: (item: Item) => void,
    applyTo(target: ItemTarget): void,
};
