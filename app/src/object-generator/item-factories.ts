import { ItemKind, type Carrier, type Item } from '../item/item';
import { Life, LIFE_WIDTH } from '../item/life/life';
import { Fireball, FIREBALL_WIDTH } from '../item/fireball/fireball';

export type ItemFactory = (carrier: Carrier) => Item;

function randomOffset(carrier: Carrier, itemWidth: number): number {
    return Math.floor(Math.random() * (carrier.width - itemWidth));
}

export const ITEM_FACTORIES: Record<ItemKind, ItemFactory> = {
    [ItemKind.Life]: carrier => new Life(carrier, randomOffset(carrier, LIFE_WIDTH)),
    [ItemKind.Fireball]: carrier => new Fireball(carrier, randomOffset(carrier, FIREBALL_WIDTH)),
};
