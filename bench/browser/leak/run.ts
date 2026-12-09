import type {PreviewServer} from 'vite';
import {
  chromium,
  type Browser,
  type CDPSession,
  type Page,
} from 'playwright-core';
import {chromiumPath, VIEWPORT} from '../../../browser-game/chromium.ts';
import {SEED, seedPageRandom} from '../../../browser-game/seeded-random.ts';
import {servedScenario} from '../serve-scenario.ts';
import {BenchBuild} from '../bench-build.ts';
import {LONG_FRAME_MS, pageProbe} from '../page-probe.ts';
import {playGames} from './play-games.ts';
import {sampleMemory, type MemorySample} from './sample-memory.ts';
import {
  leakChecks,
  leaks,
  WARM_UP_GAMES,
  type LeakCheck,
} from './leak-verdict.ts';

// The scenario that makes the most platforms, shards and hearts, so a leak of them grows fastest.
const SCENARIO = 'busy';
const games: number = Number(process.env.FREEFALL_LEAK_GAMES ?? 30);

type Played = {
  samples: MemorySample[];
  browserClasses: string[];
};

async function globalClasses(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Object.getOwnPropertyNames(window).filter(
      name =>
        typeof (window as unknown as Record<string, unknown>)[name] ===
        'function',
    ),
  );
}

async function sampleGames(url: string): Promise<Played> {
  const browser: Browser = await chromium.launch({
    executablePath: chromiumPath,
  });
  try {
    const page: Page = await browser.newPage({viewport: VIEWPORT});
    await page.addInitScript(seedPageRandom, SEED);
    await page.addInitScript(pageProbe, LONG_FRAME_MS);
    await page.goto(url);
    const browserClasses: string[] = await globalClasses(page);
    const cdp: CDPSession = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const samples: MemorySample[] = [];
    await playGames(page, games, async game => {
      const sample: MemorySample = await sampleMemory(cdp);
      samples.push(sample);
      const warmUp: string = game <= WARM_UP_GAMES ? ' (warm-up)' : '';
      process.stdout.write(
        `game ${game}: heap ${(sample.heapBytes / 1e6).toFixed(2)} MB, ` +
          `${sample.listeners} listeners, ${sample.nodes} nodes${warmUp}\n`,
      );
    });
    return {samples, browserClasses};
  } finally {
    await browser.close();
  }
}

const server: PreviewServer = await servedScenario(
  SCENARIO,
  BenchBuild.Readable,
);
let played: Played;
try {
  played = await sampleGames(server.resolvedUrls?.local[0] ?? '');
} finally {
  await server.close();
}

const checks: LeakCheck[] = leakChecks(played.samples, played.browserClasses);
for (const check of checks) {
  const verdict: string = leaks(check) ? 'LEAK' : 'ok';
  process.stdout.write(
    `${check.name}: ${check.measured.toFixed(2)} ${check.unit} (limit ${check.limit}) ${verdict}\n`,
  );
}
if (checks.some(leaks)) {
  process.exitCode = 1;
}
