import {ItemKind, type Carrier, type Item} from '../item/item';
import {Life, LIFE_WIDTH} from '../item/life/life';
import {Fireball, FIREBALL_WIDTH} from '../item/fireball/fireball';
import {
  WormholeItem,
  WORMHOLE_ITEM_WIDTH,
} from '../item/wormhole/wormhole-item';

export type ItemFactory = (carrier: Carrier, placeRoll: number) => Item;

function offsetForRoll(
  carrier: Carrier,
  itemWidth: number,
  placeRoll: number,
): number {
  return Math.floor(placeRoll * (carrier.width - itemWidth));
}

export const ITEM_FACTORIES: Record<ItemKind, ItemFactory> = {
  [ItemKind.Life]: (carrier, placeRoll) =>
    new Life(carrier, offsetForRoll(carrier, LIFE_WIDTH, placeRoll)),
  [ItemKind.Fireball]: (carrier, placeRoll) =>
    new Fireball(carrier, offsetForRoll(carrier, FIREBALL_WIDTH, placeRoll)),
  [ItemKind.Wormhole]: (carrier, placeRoll) =>
    new WormholeItem(
      carrier,
      offsetForRoll(carrier, WORMHOLE_ITEM_WIDTH, placeRoll),
    ),
};
