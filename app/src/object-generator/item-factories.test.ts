import {ITEM_FACTORIES} from './item-factories';
import {Life} from '../item/life/life';
import {Fireball} from '../item/fireball/fireball';
import {WormholeItem} from '../item/wormhole/wormhole-item';
import {ItemKind, type Item} from '../item/item';
import {givenAPlatform, type BasicPlatform} from '../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

describe('ITEM_FACTORIES', () => {
  it('makes a life on the platform, 0.5 of the way across the 82 px an 18 px heart leaves on a 100 px platform for a place roll of 0.5', () => {
    const placeRoll: number = 0.5;
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });

    const item: Item = ITEM_FACTORIES[ItemKind.Life](platform, placeRoll);

    expect(item).toBeInstanceOf(Life);
    expect(item.carrier).toBe(platform);
    expect((item as Life).position).toEqual(aPoint(141, 184));
  });

  it("keeps the heart on the platform for a place roll just under 1: its right edge at most at the platform's", () => {
    const placeRoll: number = 0.9999;
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });

    const life: Life = ITEM_FACTORIES[ItemKind.Life](
      platform,
      placeRoll,
    ) as Life;

    expect(life.position.x + 18).toBeLessThanOrEqual(200);
  });
});

describe('ITEM_FACTORIES for fireballs', () => {
  it('makes a fireball on the platform, 0.5 of the way across the 89 px an 11 px flame leaves on a 100 px platform for a place roll of 0.5', () => {
    const placeRoll: number = 0.5;
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });

    const item: Item = ITEM_FACTORIES[ItemKind.Fireball](platform, placeRoll);

    expect(item).toBeInstanceOf(Fireball);
    expect(item.carrier).toBe(platform);
    expect(item.position).toEqual(aPoint(144, 185));
  });
});

describe('ITEM_FACTORIES for wormholes', () => {
  it('makes a wormhole on the platform, 0.5 of the way across the 87 px a 13 px swirl leaves on a 100 px platform for a place roll of 0.5', () => {
    const placeRoll: number = 0.5;
    const platform: BasicPlatform = givenAPlatform({
      position: aPoint(100, 200),
      speed: -3,
    });

    const item: Item = ITEM_FACTORIES[ItemKind.Wormhole](platform, placeRoll);

    expect(item).toBeInstanceOf(WormholeItem);
    expect(item.carrier).toBe(platform);
    expect(item.position).toEqual(aPoint(143, 187));
  });
});
