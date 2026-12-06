import type { Platform } from '../platform/platform';
import type { PlatformGenerator } from '../platform/platform-generator';
import type { SpawningConfig } from '../game/game-config';
import type { Item, ItemKind } from '../item/item';
import { ITEM_FACTORIES } from './item-factories';
import { kindForRoll } from '../chance/kind-for-roll';

export class ObjectGenerator {
    private readonly spawning: SpawningConfig;
    private readonly platforms: PlatformGenerator;
    platformGenerated: (platform: Platform) => void = () => {};
    itemGenerated: (item: Item) => void = () => {};

    constructor(spawning: SpawningConfig, platforms: PlatformGenerator) {
        this.spawning = spawning;
        this.platforms = platforms;
    }

    tick(): void {
        const platform: Platform | undefined = this.platforms.nextPlatform();
        if (!platform) {
            return;
        }
        this.platformGenerated(platform);
        const itemKind: ItemKind | undefined = kindForRoll(Math.random(), this.spawning[platform.kind].items);
        if (itemKind) {
            this.itemGenerated(ITEM_FACTORIES[itemKind](platform));
        }
    }
}
