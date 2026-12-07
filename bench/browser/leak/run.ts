import type { PreviewServer } from 'vite';
import { chromium, type Browser, type CDPSession, type Page } from 'playwright-core';
import { chromiumPath, LONG_FRAME_MS, SEED, VIEWPORT } from '../browser-settings.ts';
import { servedScenario } from '../serve-scenario.ts';
import { BenchBuild } from '../bench-build.ts';
import { pageProbe } from '../page-probe.ts';
import { playGames } from './play-games.ts';
import { sampleMemory, type MemorySample } from './sample-memory.ts';
import { leakChecks, leaks, WARM_UP_GAMES, type LeakCheck } from './leak-verdict.ts';

// The scenario that makes the most platforms, shards and hearts, so a leak of them grows fastest.
const SCENARIO = 'busy';
const games: number = Number(process.env.FREEFALL_LEAK_GAMES ?? 30);

async function sampleGames(url: string): Promise<MemorySample[]> {
    const browser: Browser = await chromium.launch({ executablePath: chromiumPath });
    try {
        const page: Page = await browser.newPage({ viewport: VIEWPORT });
        await page.addInitScript(pageProbe, { seed: SEED, longFrameMs: LONG_FRAME_MS });
        await page.goto(url);
        const cdp: CDPSession = await page.context().newCDPSession(page);
        await cdp.send('Performance.enable');
        const samples: MemorySample[] = [];
        await playGames(page, games, async (game) => {
            const sample: MemorySample = await sampleMemory(cdp);
            samples.push(sample);
            const warmUp: string = game <= WARM_UP_GAMES ? ' (warm-up)' : '';
            process.stdout.write(`game ${game}: heap ${(sample.heapBytes / 1e6).toFixed(2)} MB, `
                + `${sample.listeners} listeners, ${sample.nodes} nodes${warmUp}\n`);
        });
        return samples;
    } finally {
        await browser.close();
    }
}

const server: PreviewServer = await servedScenario(SCENARIO, BenchBuild.Readable);
let samples: MemorySample[];
try {
    samples = await sampleGames(server.resolvedUrls?.local[0] ?? '');
} finally {
    await server.close();
}

const checks: LeakCheck[] = leakChecks(samples);
for (const check of checks) {
    const verdict: string = leaks(check) ? 'LEAK' : 'ok';
    process.stdout.write(`${check.name}: ${check.measured.toFixed(2)} ${check.unit} (limit ${check.limit}) ${verdict}\n`);
}
if (checks.some(leaks)) {
    process.exitCode = 1;
}
