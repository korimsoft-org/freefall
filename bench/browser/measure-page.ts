import type { CDPSession, Page } from 'playwright-core';
import type { PageMeasurement, ProbeCounts } from './passes.ts';
import { PROBE_GLOBAL } from './page-probe.ts';

export type ChromiumMetric = { name: string, value: number };

export const metricOf = (metrics: ChromiumMetric[], name: string): number =>
    metrics.find(metric => metric.name === name)?.value ?? Number.NaN;

export async function chromiumMetrics(cdp: CDPSession): Promise<ChromiumMetric[]> {
    return (await cdp.send('Performance.getMetrics')).metrics;
}

async function probeCounts(page: Page): Promise<ProbeCounts> {
    return page.evaluate((name) => ({ ...(window as unknown as Record<string, ProbeCounts>)[name] }), PROBE_GLOBAL);
}

// Chromium's own counters, read before and after the play: busy time of the page's main thread
// (TaskDuration) and the part of it spent running scripts (ScriptDuration), both in seconds.
export async function measurePage(page: Page, play: () => Promise<void>): Promise<PageMeasurement> {
    const cdp: CDPSession = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const before: ChromiumMetric[] = await chromiumMetrics(cdp);
    await page.evaluate((name) => {
        Object.assign((window as unknown as Record<string, ProbeCounts>)[name], { frames: 0, longFrames: 0 });
    }, PROBE_GLOBAL);
    const startedAt: number = performance.now();
    await play();
    const seconds: number = (performance.now() - startedAt) / 1000;
    const after: ChromiumMetric[] = await chromiumMetrics(cdp);
    const probe: ProbeCounts = await probeCounts(page);
    // Without a collection first, the heap size depends on when the last one happened to run.
    await cdp.send('HeapProfiler.collectGarbage');
    const afterCollection: ChromiumMetric[] = await chromiumMetrics(cdp);
    const delta = (name: string): number => metricOf(after, name) - metricOf(before, name);
    return {
        seconds,
        cpuMs: delta('TaskDuration') * 1000,
        scriptMs: delta('ScriptDuration') * 1000,
        heapBytes: metricOf(afterCollection, 'JSHeapUsedSize'),
        probe,
    };
}
