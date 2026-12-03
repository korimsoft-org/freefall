import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { formatNumber, formatTable } from './table.js';

const PART_FILES = ['tick.json', 'draw.json', 'browser.json'];

const { values: options } = parseArgs({
    options: {
        out: { type: 'string', default: 'bench/.results/latest.json' },
        'node-only': { type: 'boolean', default: false },
    },
});

function run(command, args, partsFolder) {
    const result = spawnSync(command, args, {
        stdio: ['ignore', 'ignore', 'inherit'],
        env: { ...process.env, FREEFALL_BENCH_OUT_DIR: partsFolder },
    });
    if (result.status !== 0) {
        throw new Error(`${command} ${args.join(' ')} failed`);
    }
}

function readParts(partsFolder) {
    return PART_FILES.flatMap((file) => {
        try {
            return JSON.parse(readFileSync(join(partsFolder, file), 'utf8'));
        } catch {
            return [];
        }
    });
}

const partsFolder = mkdtempSync(join(tmpdir(), 'freefall-bench-parts-'));
try {
    run('pnpm', ['-s', 'bench:node'], partsFolder);
    if (!options['node-only']) {
        run('node', ['bench/browser/run.js'], partsFolder);
    }
    const metrics = readParts(partsFolder);
    const out = resolve(options.out);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(metrics, null, 2));
    console.log(formatTable(['metric', 'value', 'unit'], metrics.map(({ name, value, unit }) => [name, formatNumber(value), unit])));
    console.log(`\nSaved in ${out}`);
} finally {
    rmSync(partsFolder, { recursive: true, force: true });
}
