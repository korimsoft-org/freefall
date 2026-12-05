// One roll for all kinds, each kind taking the next slice of it, so at most one kind comes out.
export function rollKind<Kind extends string>(chances: Partial<Record<Kind, number>>): Kind | undefined {
    const roll: number = Math.random();
    let reach = 0;
    for (const [kind, chance] of Object.entries(chances) as [Kind, number][]) {
        reach += chance;
        if (roll < reach) {
            return kind;
        }
    }
    return undefined;
}
