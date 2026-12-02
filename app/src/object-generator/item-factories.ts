import { ItemKind, type Carrier, type Item } from '../item/item';
import { Life, LIFE_WIDTH } from '../item/life/life';

export type ItemFactory = (carrier: Carrier) => Item;

function randomOffset(carrier: Carrier, itemWidth: number): number {
    return Math.floor(Math.random() * (carrier.width - itemWidth));
}

export const ITEM_FACTORIES: Record<ItemKind, ItemFactory> = {
    [ItemKind.Life]: carrier => new Life(carrier, randomOffset(carrier, LIFE_WIDTH)),
};
