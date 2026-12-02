import type { Carrier, Item, ItemKind } from '../item/item';
import { Life, LIFE_WIDTH } from '../life/life';

export type ItemFactory = (carrier: Carrier) => Item;

function randomOffset(carrier: Carrier, itemWidth: number): number {
    return Math.floor(Math.random() * (carrier.width - itemWidth));
}

export const ITEM_FACTORIES: Record<ItemKind, ItemFactory> = {
    life: carrier => new Life(carrier, randomOffset(carrier, LIFE_WIDTH)),
};
