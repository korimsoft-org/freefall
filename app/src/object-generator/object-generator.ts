import type { BasicPlatform } from '../platform/basic-platform/basic-platform';
import type { PlatformGenerator } from '../platform/platform-generator';
import type { ItemChances, SpawningConfig } from '../game-config/game-config';
import type { Item, ItemKind } from '../item/item';
import { ITEM_FACTORIES } from './item-factories';

export class ObjectGenerator {
    private readonly spawning: SpawningConfig;
    private readonly platforms: PlatformGenerator;
    platformGenerated: (platform: BasicPlatform) => void = () => {};
    itemGenerated: (item: Item) => void = () => {};

    constructor(spawning: SpawningConfig, platforms: PlatformGenerator) {
        this.spawning = spawning;
        this.platforms = platforms;
    }

    tick(): void {
        const { chance, items } = this.spawning.basic;
        if (Math.random() >= chance) {
            return;
        }
        const platform: BasicPlatform | undefined = this.platforms.nextPlatform();
        if (!platform) {
            return;
        }
        this.platformGenerated(platform);
        const kind: ItemKind | undefined = rollItem(items);
        if (kind) {
            this.itemGenerated(ITEM_FACTORIES[kind](platform));
        }
    }
}

// One roll for all kinds, each kind taking the next slice of it, so a platform carries at most one item.
function rollItem(chances: ItemChances): ItemKind | undefined {
    const roll: number = Math.random();
    let reach = 0;
    for (const [kind, chance] of Object.entries(chances) as [ItemKind, number][]) {
        reach += chance;
        if (roll < reach) {
            return kind;
        }
    }
    return undefined;
}
