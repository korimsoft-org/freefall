import type { MemorySample } from './sample-memory.ts';

// Sprite caches, the JIT and the first menu animations settle during the first games.
export const WARM_UP_GAMES = 3;
export const MAX_HEAP_GROWTH_PER_GAME_KB = 50;
// A sample now and then catches a screen while it animates, with about a hundred nodes more for a moment.
const COUNT_WINDOW = 3;
// V8's plain objects and arrays keep settling for about ten games; a leak of the game's own objects shows in its classes.
const UNCHECKED_CLASSES: string[] = ['Object', 'Array'];
// V8's own entries, such as the scopes of closures, say less about where a leak is than the game's classes.
const V8_ENTRY_PREFIX = 'system / ';

export type LeakCheck = {
    name: string,
    unit: string,
    measured: number,
    limit: number,
};

export const leaks = (check: LeakCheck): boolean => check.measured > check.limit;

function slope(values: number[]): number {
    const meanX: number = (values.length - 1) / 2;
    const meanY: number = values.reduce((sum, value) => sum + value, 0) / values.length;
    let covariance = 0;
    let variance = 0;
    values.forEach((value, x) => {
        covariance += (x - meanX) * (value - meanY);
        variance += (x - meanX) ** 2;
    });
    return covariance / variance;
}

const lowest = (values: number[]): number => Math.min(...values);

function growth(values: number[]): number {
    return lowest(values.slice(-COUNT_WINDOW)) - lowest(values.slice(0, COUNT_WINDOW));
}

function classChecks(settled: MemorySample[]): LeakCheck[] {
    const classes: Set<string> = new Set(settled.flatMap(sample => [...sample.objectsByClass.keys()]));
    const checks: LeakCheck[] = [...classes]
        .filter(name => !UNCHECKED_CLASSES.includes(name))
        .map(name => ({
            name: `${name} objects added`,
            unit: 'objects',
            measured: growth(settled.map(sample => sample.objectsByClass.get(name) ?? 0)),
            limit: 0,
        }))
        .filter(leaks)
        .sort((one, other) => Number(one.name.startsWith(V8_ENTRY_PREFIX)) - Number(other.name.startsWith(V8_ENTRY_PREFIX))
            || other.measured - one.measured);
    return checks.length > 0 ? checks : [{ name: 'objects added to a class of the game', unit: 'objects', measured: 0, limit: 0 }];
}

export function leakChecks(samples: MemorySample[]): LeakCheck[] {
    const settled: MemorySample[] = samples.slice(WARM_UP_GAMES);
    if (settled.length < 2 * COUNT_WINDOW) {
        throw new Error(`The leak test needs at least ${WARM_UP_GAMES + 2 * COUNT_WINDOW} games`);
    }
    return [
        {
            name: 'heap growth per game',
            unit: 'KB',
            measured: slope(settled.map(sample => sample.heapBytes)) / 1000,
            limit: MAX_HEAP_GROWTH_PER_GAME_KB,
        },
        {
            name: 'event listeners added',
            unit: 'listeners',
            measured: growth(settled.map(sample => sample.listeners)),
            limit: 0,
        },
        {
            name: 'DOM nodes added',
            unit: 'nodes',
            measured: growth(settled.map(sample => sample.nodes)),
            limit: 0,
        },
        ...classChecks(settled),
    ];
}
