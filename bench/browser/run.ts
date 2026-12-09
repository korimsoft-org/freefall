import type {PreviewServer} from 'vite';
import {chromium, type Browser, type Page} from 'playwright-core';
import {PASSES, type PageMeasurement, type Pass} from './passes.ts';
import {LONG_FRAME_MS, pageProbe} from './page-probe.ts';
import {playGame, type Played} from './play-game.ts';
import {measurePage} from './measure-page.ts';
import {Better, reportMetrics, type Metric} from '../metric.ts';
import {readScenarios} from '../scenarios.ts';
import {chromiumPath, VIEWPORT} from '../../browser-game/chromium.ts';
import {SEED, seedPageRandom} from '../../browser-game/seeded-random.ts';
import {servedScenario} from './serve-scenario.ts';

const seconds: number = Number(process.env.FREEFALL_BENCH_SECONDS ?? 15);

async function runPass(
  url: string,
  pass: Pass,
): Promise<Played<PageMeasurement>> {
  const browser: Browser = await chromium.launch({
    executablePath: chromiumPath,
    args: pass.chromiumArgs,
  });
  try {
    const page: Page = await browser.newPage({viewport: VIEWPORT});
    await page.addInitScript(seedPageRandom, SEED);
    await page.addInitScript(pageProbe, LONG_FRAME_MS);
    await page.goto(url);
    return await playGame(page, seconds, play => measurePage(page, play));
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
      const named = (metric: Metric): Metric => ({
        ...metric,
        name: `browser ${scenario} ${pass.name}: ${metric.name}`,
      });
      metrics.push(...pass.metrics(measured).map(named));
      metrics.push(
        named({
          name: 'games started again',
          unit: 'games',
          value: measured.restarts,
          better: Better.Neither,
        }),
      );
    }
    return metrics;
  } finally {
    await server.close();
  }
}

const metrics: Metric[] = [];
for (const scenario of Object.keys(readScenarios())) {
  metrics.push(...(await scenarioMetrics(scenario)));
}
reportMetrics('browser', metrics);
