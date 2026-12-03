import { build, preview, type PreviewServer } from 'vite';
import { chromium, type Browser, type Page } from 'playwright-core';
import { PASSES, type PageMeasurement, type Pass } from './passes.ts';
import { pageProbe } from './page-probe.ts';
import { playGame, type Played } from './play-game.ts';
import { measurePage } from './measure-page.ts';
import { Better, reportMetrics, type Metric } from '../metric.ts';
import { readScenarios } from '../scenarios.ts';

const CONFIG_FILE = 'bench/browser/vite.bench.config.ts';
const SEED = 20261203;
const LONG_FRAME_MS = 25;
const VIEWPORT = { width: 1024, height: 600 };
const seconds: number = Number(process.env.FREEFALL_BENCH_SECONDS ?? 15);
const chromiumPath: string = process.env.FREEFALL_CHROMIUM ?? '/usr/bin/chromium';

async function servedScenario(scenario: string): Promise<PreviewServer> {
    process.env.FREEFALL_BENCH_SCENARIO = scenario;
    await build({ configFile: CONFIG_FILE });
    return preview({ configFile: CONFIG_FILE, preview: { host: '127.0.0.1', port: 0, strictPort: false } });
}

async function runPass(url: string, pass: Pass): Promise<Played<PageMeasurement>> {
    const browser: Browser = await chromium.launch({ executablePath: chromiumPath, args: pass.chromiumArgs });
    try {
        const page: Page = await browser.newPage({ viewport: VIEWPORT });
        await page.addInitScript(pageProbe, { seed: SEED, longFrameMs: LONG_FRAME_MS });
        await page.goto(url);
        return await playGame(page, seconds, (play) => measurePage(page, play));
    } finally {
        await browser.close();
    }
}

async function scenarioMetrics(scenario: string): Promise<Metric[]> {
    const server: PreviewServer = await servedScenario(scenario);
    try {
        const url: string = server.resolvedUrls?.local[0] ?? '';
        const metrics: Metric[] = [];
        for (const pass of PASSES) {
            const measured: Played<PageMeasurement> = await runPass(url, pass);
            const named = (metric: Metric): Metric => ({ ...metric, name: `browser ${scenario} ${pass.name}: ${metric.name}` });
            metrics.push(...pass.metrics(measured).map(named));
            metrics.push(named({ name: 'games started again', unit: 'games', value: measured.restarts, better: Better.Neither }));
        }
        return metrics;
    } finally {
        await server.close();
    }
}

const metrics: Metric[] = [];
for (const scenario of Object.keys(readScenarios())) {
    metrics.push(...await scenarioMetrics(scenario));
}
reportMetrics('browser', metrics);
