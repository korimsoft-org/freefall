const metricOf = (metrics, name) => metrics.find(metric => metric.name === name).value;

// Chromium's own counters, read before and after the play: busy time of the page's main thread
// (TaskDuration) and the part of it spent running scripts (ScriptDuration), both in seconds.
export async function measurePage(page, play) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const before = (await cdp.send('Performance.getMetrics')).metrics;
    await page.evaluate(() => {
        window.__freefallProbe.frames = 0;
        window.__freefallProbe.longFrames = 0;
    });
    const startedAt = performance.now();
    await play();
    const seconds = (performance.now() - startedAt) / 1000;
    const after = (await cdp.send('Performance.getMetrics')).metrics;
    const probe = await page.evaluate(() => ({ ...window.__freefallProbe }));
    // Without a collection first, the heap size depends on when the last one happened to run.
    await cdp.send('HeapProfiler.collectGarbage');
    const afterCollection = (await cdp.send('Performance.getMetrics')).metrics;
    const delta = (name) => metricOf(after, name) - metricOf(before, name);
    return {
        seconds,
        cpuMs: delta('TaskDuration') * 1000,
        scriptMs: delta('ScriptDuration') * 1000,
        heapBytes: metricOf(afterCollection, 'JSHeapUsedSize'),
        probe,
    };
}
