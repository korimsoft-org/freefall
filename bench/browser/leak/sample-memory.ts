import type { CDPSession } from 'playwright-core';
import { objectsByClass } from './heap-snapshot.ts';
import { chromiumMetrics, metricOf, type ChromiumMetric } from '../measure-page.ts';

export type MemorySample = {
    heapBytes: number,
    listeners: number,
    nodes: number,
    objectsByClass: Map<string, number>,
};

export async function sampleMemory(cdp: CDPSession): Promise<MemorySample> {
    await cdp.send('HeapProfiler.collectGarbage');
    const metrics: ChromiumMetric[] = await chromiumMetrics(cdp);
    return {
        heapBytes: metricOf(metrics, 'JSHeapUsedSize'),
        listeners: metricOf(metrics, 'JSEventListeners'),
        nodes: metricOf(metrics, 'Nodes'),
        objectsByClass: await objectsByClass(cdp),
    };
}
