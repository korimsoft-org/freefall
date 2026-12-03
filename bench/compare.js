import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { formatTable } from './table.js';
import { compareRows } from './compare-results.js';

const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: {
        rounds: { type: 'string', default: '3' },
        'node-only': { type: 'boolean', default: false },
    },
});
const ref = positionals[0] ?? 'main';
const rounds = Number(options.rounds);

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function runOrFail(command, args, cwd) {
    const result = spawnSync(command, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
    if (result.status !== 0) {
        throw new Error(`${command} ${args.join(' ')} failed in ${cwd}`);
    }
}

function benchmark(tree, resultsFolder, label) {
    const out = join(resultsFolder, `${label}.json`);
    runOrFail('node', ['bench/run.js', '--out', out, ...(options['node-only'] ? ['--node-only'] : [])], tree);
    return JSON.parse(readFileSync(out, 'utf8'));
}

const sha = git('rev-parse', '--verify', `${ref}^{commit}`);
const workingTree = git('rev-parse', '--show-toplevel');
const scratch = mkdtempSync(join(tmpdir(), 'freefall-bench-'));
const baseTree = join(scratch, 'base');
git('worktree', 'add', '--detach', baseTree, sha);
try {
    const basePackage = JSON.parse(readFileSync(join(baseTree, 'package.json'), 'utf8'));
    if (!basePackage.scripts?.bench) {
        throw new Error(`${ref} has no benchmark yet: compare against a commit that has bench/run.js.`);
    }
    if (spawnSync('git', ['diff', '--quiet', sha, '--', 'bench'], { cwd: workingTree }).status !== 0) {
        console.warn(`Warning: bench/ differs between ${ref} and the working tree, so the two sides are measured by different benchmark code.\n`);
    }
    console.error(`Installing the packages of ${ref} …`);
    runOrFail('pnpm', ['install', '--frozen-lockfile', '--prefer-offline', '--silent'], baseTree);

    const resultsFolder = join(scratch, 'results');
    const baseRounds = [];
    const currentRounds = [];
    // The two sides take turns, so a slower or faster spell of the machine falls on both.
    for (let round = 1; round <= rounds; round++) {
        console.error(`Round ${round} of ${rounds}: ${ref} …`);
        baseRounds.push(benchmark(baseTree, resultsFolder, `base-${round}`));
        console.error(`Round ${round} of ${rounds}: working tree …`);
        currentRounds.push(benchmark(workingTree, resultsFolder, `current-${round}`));
    }
    console.log(`\nMedians of ${rounds} rounds each\n`);
    console.log(formatTable(['metric', ref, 'working tree', 'unit', 'change', 'verdict'], compareRows(baseRounds, currentRounds)));
} finally {
    git('worktree', 'remove', '--force', baseTree);
    rmSync(scratch, { recursive: true, force: true });
}
