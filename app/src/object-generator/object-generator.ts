import type { Platform } from '../platform/platform';
import type { PlatformFactory, PlatformGenerator } from '../platform/platform-generator';
import type { PlatformKind } from '../platform/platform-kind';
import type { SpawningConfig } from '../game-config/game-config';
import type { Item, ItemKind } from '../item/item';
import { ITEM_FACTORIES } from './item-factories';
import { rollKind } from './roll-kind';

export class ObjectGenerator {
    private readonly spawning: SpawningConfig;
    private readonly platformChances: Partial<Record<PlatformKind, number>>;
    private readonly platforms: PlatformGenerator;
    private readonly factories: Record<PlatformKind, PlatformFactory>;
    platformGenerated: (platform: Platform) => void = () => {};
    itemGenerated: (item: Item) => void = () => {};

    constructor(spawning: SpawningConfig, platforms: PlatformGenerator, factories: Record<PlatformKind, PlatformFactory>) {
        this.spawning = spawning;
        this.platformChances = Object.fromEntries(Object.entries(spawning).map(([kind, { chance }]) => [kind, chance]));
        this.platforms = platforms;
        this.factories = factories;
    }

    tick(): void {
        const kind: PlatformKind | undefined = rollKind(this.platformChances);
        if (!kind) {
            return;
        }
        const platform: Platform | undefined = this.platforms.nextPlatform(this.factories[kind]);
        if (!platform) {
            return;
        }
        this.platformGenerated(platform);
        const itemKind: ItemKind | undefined = rollKind(this.spawning[kind].items);
        if (itemKind) {
            this.itemGenerated(ITEM_FACTORIES[itemKind](platform));
        }
    }
}
