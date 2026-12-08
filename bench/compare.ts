import {
  execFileSync,
  spawnSync,
  type SpawnSyncReturns,
} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {formatTable} from './table.ts';
import {compareRows} from './compare-results.ts';
import type {Metric} from './metric.ts';

type PackageJson = {scripts?: Record<string, string>};

const {values: options, positionals} = parseArgs({
  allowPositionals: true,
  options: {
    rounds: {type: 'string', default: '3'},
    'node-only': {type: 'boolean', default: false},
  },
});
const ref: string = positionals[0] ?? 'main';
const rounds: number = Number(options.rounds);

const git = (...args: string[]): string =>
  execFileSync('git', args, {encoding: 'utf8'}).trim();

function runOrFail(command: string, args: string[], cwd: string): void {
  const result: SpawnSyncReturns<Buffer> = spawnSync(command, args, {
    cwd,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed in ${cwd}`);
  }
}

// Each side runs its own bench script, so a ref is measured by the benchmark it had.
function benchmark(
  tree: string,
  resultsFolder: string,
  label: string,
): Metric[] {
  const out: string = join(resultsFolder, `${label}.json`);
  runOrFail(
    'pnpm',
    [
      '-s',
      'bench',
      '--out',
      out,
      ...(options['node-only'] ? ['--node-only'] : []),
    ],
    tree,
  );
  return JSON.parse(readFileSync(out, 'utf8'));
}

const sha: string = git('rev-parse', '--verify', `${ref}^{commit}`);
const workingTree: string = git('rev-parse', '--show-toplevel');
const scratch: string = mkdtempSync(join(tmpdir(), 'freefall-bench-'));
const baseTree: string = join(scratch, 'base');
git('worktree', 'add', '--detach', baseTree, sha);
try {
  const basePackage: PackageJson = JSON.parse(
    readFileSync(join(baseTree, 'package.json'), 'utf8'),
  );
  if (!basePackage.scripts?.bench) {
    throw new Error(
      `${ref} has no benchmark yet: compare against a commit that has bench/.`,
    );
  }
  if (
    spawnSync('git', ['diff', '--quiet', sha, '--', 'bench'], {
      cwd: workingTree,
    }).status !== 0
  ) {
    console.warn(
      `Warning: bench/ differs between ${ref} and the working tree, so the two sides are measured by different benchmark code.\n`,
    );
  }
  console.error(`Installing the packages of ${ref} …`);
  runOrFail(
    'pnpm',
    ['install', '--frozen-lockfile', '--prefer-offline', '--silent'],
    baseTree,
  );

  const resultsFolder: string = join(scratch, 'results');
  const baseRounds: Metric[][] = [];
  const currentRounds: Metric[][] = [];
  // The two sides take turns, so a slower or faster spell of the machine falls on both.
  for (let round = 1; round <= rounds; round++) {
    console.error(`Round ${round} of ${rounds}: ${ref} …`);
    baseRounds.push(benchmark(baseTree, resultsFolder, `base-${round}`));
    console.error(`Round ${round} of ${rounds}: working tree …`);
    currentRounds.push(
      benchmark(workingTree, resultsFolder, `current-${round}`),
    );
  }
  console.log(`\nMedians of ${rounds} rounds each\n`);
  console.log(
    formatTable(
      ['metric', ref, 'working tree', 'unit', 'change', 'verdict'],
      compareRows(baseRounds, currentRounds),
    ),
  );
} finally {
  git('worktree', 'remove', '--force', baseTree);
  rmSync(scratch, {recursive: true, force: true});
}
