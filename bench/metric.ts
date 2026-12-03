import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const Better = {
    Lower: 'lower',
    Higher: 'higher',
    Neither: 'neither',
} as const;

export type Better = typeof Better[keyof typeof Better];

export type Metric = {
    name: string,
    unit: string,
    value: number,
    better: Better,
};

// bench/run.ts names the folder; a part run on its own (pnpm bench:node, pnpm bench:browser) only prints.
export function reportMetrics(part: string, metrics: Metric[]): void {
    for (const { name, unit, value } of metrics) {
        process.stdout.write(`${name}: ${value.toFixed(2)} ${unit}\n`);
    }
    const folder: string | undefined = process.env.FREEFALL_BENCH_OUT_DIR;
    if (folder) {
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, `${part}.json`), JSON.stringify(metrics, null, 2));
    }
}
