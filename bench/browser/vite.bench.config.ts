import {resolve} from 'node:path';
import type {UserConfig} from 'vite';
import baseConfig from '../../vite.config.ts';
import {readScenarios, type ScenarioChanges} from '../scenarios.ts';
import {BENCH_BUILD_VARIABLE, BenchBuild} from './bench-build.ts';
import {gameConfigPlugin} from '../../browser-game/game-config-plugin.ts';

const scenarioName: string = process.env.FREEFALL_BENCH_SCENARIO ?? '';
const benchBuild: string =
  process.env[BENCH_BUILD_VARIABLE] ?? BenchBuild.Release;
const scenarioChanges: ScenarioChanges | undefined =
  readScenarios()[scenarioName];
if (!scenarioChanges) {
  throw new Error(`Unknown benchmark scenario "${scenarioName}"`);
}

const benchConfig: UserConfig = {
  ...baseConfig,
  plugins: [
    ...(baseConfig.plugins ?? []),
    gameConfigPlugin(gameConfig => ({...gameConfig, ...scenarioChanges})),
  ],
  // The leak test counts objects by their class names, which minifying shortens.
  build: {
    ...baseConfig.build,
    minify: benchBuild === BenchBuild.Release,
    outDir: resolve(`bench/.dist/${scenarioName}-${benchBuild}`),
  },
  logLevel: 'warn',
};

export default benchConfig;
