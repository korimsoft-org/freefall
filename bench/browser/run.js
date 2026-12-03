import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, preview } from 'vite';
import { chromium } from 'playwright-core';
import { PASSES, Better } from './passes.js';
import { pageProbe } from './page-probe.js';
import { playGame } from './play-game.js';
import { measurePage } from './measure-page.js';

const CONFIG_FILE = 'bench/browser/vite.bench.config.js';
const SEED = 20261203;
const LONG_FRAME_MS = 25;
const VIEWPORT = { width: 1024, height: 600 };
const seconds = Number(process.env.FREEFALL_BENCH_SECONDS ?? 15);
const chromiumPath = process.env.FREEFALL_CHROMIUM ?? '/usr/bin/chromium';

async function servedScenario(scenario) {
    process.env.FREEFALL_BENCH_SCENARIO = scenario;
    await build({ configFile: CONFIG_FILE });
    return preview({ configFile: CONFIG_FILE, preview: { host: '127.0.0.1', port: 0, strictPort: false } });
}

async function runPass(url, pass) {
    const browser = await chromium.launch({ executablePath: chromiumPath, args: pass.chromiumArgs });
    try {
        const page = await browser.newPage({ viewport: VIEWPORT });
        await page.addInitScript(pageProbe, { seed: SEED, longFrameMs: LONG_FRAME_MS });
        await page.goto(url);
        return await playGame(page, seconds, (play) => measurePage(page, play));
    } finally {
        await browser.close();
    }
}

async function scenarioMetrics(scenario) {
    const server = await servedScenario(scenario);
    try {
        const url = server.resolvedUrls.local[0];
        const metrics = [];
        for (const pass of PASSES) {
            const measured = await runPass(url, pass);
            metrics.push(...pass.metrics(measured).map(metric => ({ ...metric, name: `browser ${scenario} ${pass.name}: ${metric.name}` })));
            metrics.push({ name: `browser ${scenario} ${pass.name}: games started again`, unit: 'games', value: measured.restarts, better: Better.Neither });
        }
        return metrics;
    } finally {
        await server.close();
    }
}

const scenarios = Object.keys(JSON.parse(readFileSync(new URL('../scenarios.json', import.meta.url), 'utf8')));
const metrics = [];
for (const scenario of scenarios) {
    metrics.push(...await scenarioMetrics(scenario));
}
for (const { name, unit, value } of metrics) {
    console.log(`${name}: ${value.toFixed(2)} ${unit}`);
}
const folder = process.env.FREEFALL_BENCH_OUT_DIR;
if (folder) {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'browser.json'), JSON.stringify(metrics, null, 2));
}
