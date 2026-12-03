import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { formatNumber, formatTable } from './table.ts';
import type { Metric } from './metric.ts';

const PARTS: string[] = ['tick', 'draw', 'browser'];

const { values: options } = parseArgs({
    options: {
        out: { type: 'string', default: 'bench/.results/latest.json' },
        'node-only': { type: 'boolean', default: false },
    },
});

function run(command: string, args: string[], partsFolder: string): void {
    const result: SpawnSyncReturns<Buffer> = spawnSync(command, args, {
        stdio: ['ignore', 'ignore', 'inherit'],
        env: { ...process.env, FREEFALL_BENCH_OUT_DIR: partsFolder },
    });
    if (result.status !== 0) {
        throw new Error(`${command} ${args.join(' ')} failed`);
    }
}

// A part that did not run (the browser with --node-only) has no file.
function readParts(partsFolder: string): Metric[] {
    return PARTS.flatMap((part) => {
        try {
            return JSON.parse(readFileSync(join(partsFolder, `${part}.json`), 'utf8'));
        } catch {
            return [];
        }
    });
}

const partsFolder: string = mkdtempSync(join(tmpdir(), 'freefall-bench-parts-'));
try {
    run('pnpm', ['-s', 'bench:node'], partsFolder);
    if (!options['node-only']) {
        run('pnpm', ['-s', 'bench:browser'], partsFolder);
    }
    const metrics: Metric[] = readParts(partsFolder);
    const out: string = resolve(options.out);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(metrics, null, 2));
    console.log(formatTable(['metric', 'value', 'unit'], metrics.map(({ name, value, unit }) => [name, formatNumber(value), unit])));
    console.log(`\nSaved in ${out}`);
} finally {
    rmSync(partsFolder, { recursive: true, force: true });
}
