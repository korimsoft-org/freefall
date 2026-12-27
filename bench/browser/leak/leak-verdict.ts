import type {MemorySample} from './sample-memory.ts';
import {linearRegressionSlope} from '../../statistics.ts';

// Sprite caches, the JIT and the first menu animations settle during the first games.
export const WARM_UP_GAMES = 3;
export const MAX_HEAP_GROWTH_PER_GAME_KB = 50;
// A sample now and then catches a screen while it animates, with about a hundred nodes more for a moment.
const COUNT_WINDOW = 3;
// The last game stays alive until the next one starts, so a class's count swings with what that game held;
// a leak adds to it in every game, or in one game of every few.
const MAX_CLASS_GROWTH_PER_GAME = 0.25;
// A score text is drawn and kept the first time it is shown, which can be after the warm-up.
const MAX_NODE_GROWTH_PER_GAME = 0.25;
// V8's own entries, such as the scopes of closures, say less about where a leak is than the game's classes.
const V8_ENTRY_PREFIX = 'system / ';

export type LeakCheck = {
  name: string;
  unit: string;
  measured: number;
  limit: number;
};

export const leaks = (check: LeakCheck): boolean =>
  check.measured > check.limit;

const lowest = (values: number[]): number => Math.min(...values);

function growth(values: number[]): number {
  return (
    lowest(values.slice(-COUNT_WINDOW)) - lowest(values.slice(0, COUNT_WINDOW))
  );
}

// The browser's own classes swing with what it caches and with the screens that animate, and the DOM nodes check covers its elements.
function classChecks(
  settled: MemorySample[],
  browserClasses: string[],
): LeakCheck[] {
  const classes: Set<string> = new Set(
    settled.flatMap(sample => [...sample.objectsByClass.keys()]),
  );
  const checks: LeakCheck[] = [...classes]
    .filter(name => !browserClasses.includes(name))
    .map(name => ({
      name: `${name} objects added per game`,
      unit: 'objects',
      measured: linearRegressionSlope(
        settled.map(sample => sample.objectsByClass.get(name) ?? 0),
      ),
      limit: MAX_CLASS_GROWTH_PER_GAME,
    }))
    .sort((one, other) => other.measured - one.measured);
  const leaking: LeakCheck[] = checks
    .filter(leaks)
    .sort(
      (one, other) =>
        Number(one.name.startsWith(V8_ENTRY_PREFIX)) -
        Number(other.name.startsWith(V8_ENTRY_PREFIX)),
    );
  return leaking.length > 0 ? leaking : checks.slice(0, 1);
}

export function leakChecks(
  samples: MemorySample[],
  browserClasses: string[],
): LeakCheck[] {
  const settled: MemorySample[] = samples.slice(WARM_UP_GAMES);
  if (settled.length < 2 * COUNT_WINDOW) {
    throw new Error(
      `The leak test needs at least ${WARM_UP_GAMES + 2 * COUNT_WINDOW} games`,
    );
  }
  const gamesBetweenWindows: number = settled.length - COUNT_WINDOW;
  return [
    {
      name: 'heap growth per game',
      unit: 'KB',
      measured:
        linearRegressionSlope(settled.map(sample => sample.heapBytes)) / 1000,
      limit: MAX_HEAP_GROWTH_PER_GAME_KB,
    },
    {
      name: 'event listeners added',
      unit: 'listeners',
      measured: growth(settled.map(sample => sample.listeners)),
      limit: 0,
    },
    {
      name: 'DOM nodes added per game',
      unit: 'nodes',
      measured:
        growth(settled.map(sample => sample.nodes)) / gamesBetweenWindows,
      limit: MAX_NODE_GROWTH_PER_GAME,
    },
    ...classChecks(settled, browserClasses),
  ];
}
