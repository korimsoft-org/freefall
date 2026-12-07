import type { PlatformKind } from '../platform/platform-kind';
import type { ItemKind } from '../item/item';

// The kinds' chances are stacked on the one roll, each kind taking the next slice of it, so at most one kind comes out.
export function kindForRoll<Kind extends PlatformKind | ItemKind>(roll: number, chances: Partial<Record<Kind, number>>): Kind | undefined {
    let reach = 0;
    for (const [kind, chance] of Object.entries(chances) as [Kind, number][]) {
        reach += chance;
        if (roll < reach) {
            return kind;
        }
    }
    return undefined;
}
